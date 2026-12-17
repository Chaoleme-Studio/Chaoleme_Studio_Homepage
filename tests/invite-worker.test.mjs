import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import worker from "../worker/index.ts";

const ORIGIN = "https://invite.example.com";

function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
  return {
    sqlite,
    prepare(sql) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async first() { return sqlite.prepare(sql).get(...values) ?? null; },
        async run() { return sqlite.prepare(sql).run(...values); },
      };
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

function environment() {
  return {
    DB: database(),
    IP_LIMITER: { async limit() { return { success: true }; } },
    GITHUB_ORG: "XiangJieJiuJie",
    APP_ORIGIN: ORIGIN,
    TURNSTILE_SITE_KEY: "test-site-key",
    INVITES_ENABLED: "true",
    DAILY_INVITE_LIMIT: "2",
    GITHUB_CLIENT_ID: "client-id",
    GITHUB_CLIENT_SECRET: "client-secret",
    GITHUB_TOKEN: "org-token",
    TURNSTILE_SECRET: "turnstile-secret",
  };
}

function mockUpstreams(t, options = {}) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, request = {}) => {
    calls.push({ url: String(url), ...request });
    if (String(url).includes("siteverify")) {
      const body = request.body;
      assert.equal(body.get("secret"), "turnstile-secret");
      return Response.json({ success: options.turnstile !== false, hostname: "invite.example.com", action: "join" });
    }
    if (String(url).includes("login/oauth/access_token")) {
      const body = JSON.parse(request.body);
      assert.equal(body.client_secret, "client-secret");
      assert.equal(body.redirect_uri, `${ORIGIN}/api/auth/callback`);
      assert.match(body.code_verifier, /^[A-Za-z0-9_-]{43}$/);
      return Response.json({ access_token: body.code });
    }
    if (String(url) === "https://api.github.com/user") {
      const account = request.headers.Authorization.replace("Bearer code", "");
      return Response.json({ id: Number(account), login: `person${account}`, type: "User" });
    }
    if (String(url).includes("/memberships/person")) {
      assert.equal(request.headers.Authorization, "Bearer org-token");
      if (options.membershipState) return Response.json({ state: options.membershipState });
      return Response.json({ message: "Not found" }, { status: 404 });
    }
    if (String(url) === "https://api.github.com/orgs/XiangJieJiuJie/invitations") {
      assert.equal(request.headers.Authorization, "Bearer org-token");
      assert.deepEqual(JSON.parse(request.body), { invitee_id: options.expectedId ?? JSON.parse(request.body).invitee_id, role: "direct_member" });
      if (options.inviteFails) throw new Error("simulated network failure");
      return Response.json({ id: 123 }, { status: 201 });
    }
    throw new Error(`Unexpected upstream ${url}`);
  });
  return calls;
}

async function begin(env) {
  const request = new Request(`${ORIGIN}/api/auth/start`, {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.1" },
    body: JSON.stringify({ token: "turnstile-token" }),
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 200);
  const { url } = await response.json();
  const authorize = new URL(url);
  assert.equal(authorize.origin, "https://github.com");
  assert.equal(authorize.searchParams.get("code_challenge_method"), "S256");
  const cookie = response.headers.get("Set-Cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  return { state: authorize.searchParams.get("state"), cookie: cookie.split(";")[0] };
}

function finish(env, session, userId, cookie = session.cookie) {
  const url = new URL(`${ORIGIN}/api/auth/callback`);
  url.searchParams.set("state", session.state);
  url.searchParams.set("code", `code${userId}`);
  return worker.fetch(new Request(url, { headers: { Cookie: cookie, "CF-Connecting-IP": "203.0.113.1" } }), env);
}

function result(response) {
  assert.equal(response.status, 303);
  return new URL(response.headers.get("Location")).searchParams.get("result");
}

test("disabled or misconfigured service never exposes secrets", async () => {
  const env = environment();
  env.GITHUB_TOKEN = "";
  const response = await worker.fetch(new Request(`${ORIGIN}/api/config`), env);
  assert.deepEqual(await response.json(), { enabled: false, siteKey: "" });
  const denied = await worker.fetch(new Request(`${ORIGIN}/api/auth/start`, { method: "POST" }), env);
  assert.equal(denied.status, 503);
});

test("rejects cross-origin requests and invalid Turnstile tokens", async (t) => {
  const calls = mockUpstreams(t, { turnstile: false });
  const env = environment();
  const request = (origin) => new Request(`${ORIGIN}/api/auth/start`, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.1" },
    body: JSON.stringify({ token: "bad-token" }),
  });
  assert.equal((await worker.fetch(request("https://evil.example"), env)).status, 403);
  assert.equal(calls.length, 0);
  assert.equal((await worker.fetch(request(ORIGIN), env)).status, 400);
  assert.equal(env.DB.sqlite.prepare("SELECT COUNT(*) AS count FROM oauth_states").get().count, 0);
});

test("binds OAuth state to the browser, consumes it once and invites the authenticated user", async (t) => {
  const calls = mockUpstreams(t, { expectedId: 42 });
  const env = environment();
  const session = await begin(env);
  const wrongCookie = `__Host-chatinsight_oauth=${"x".repeat(43)}`;
  assert.equal(result(await finish(env, session, 42, wrongCookie)), "invalid_session");
  assert.equal(result(await finish(env, session, 42)), "sent");
  assert.equal(result(await finish(env, session, 42)), "invalid_session");
  assert.equal(calls.filter((call) => call.url.endsWith("/invitations")).length, 1);
  const saved = env.DB.sqlite.prepare("SELECT github_user_id, status, github_invitation_id FROM invitation_attempts").get();
  assert.deepEqual({ ...saved }, { github_user_id: 42, status: "sent", github_invitation_id: 123 });
});

test("enforces both the user cooldown and a strict daily reservation limit", async (t) => {
  const calls = mockUpstreams(t);
  const env = environment();
  assert.equal(result(await finish(env, await begin(env), 1)), "sent");
  assert.equal(result(await finish(env, await begin(env), 1)), "limit");
  assert.equal(result(await finish(env, await begin(env), 2)), "sent");
  assert.equal(result(await finish(env, await begin(env), 3)), "limit");
  assert.equal(calls.filter((call) => call.url.endsWith("/invitations")).length, 2);
});

test("never exceeds the daily limit when callbacks arrive together", async (t) => {
  const calls = mockUpstreams(t);
  const env = environment();
  const sessions = [];
  for (let i = 0; i < 4; i++) sessions.push(await begin(env));
  const responses = await Promise.all(sessions.map((session, index) => finish(env, session, index + 10)));
  assert.deepEqual(responses.map(result).sort(), ["limit", "limit", "sent", "sent"]);
  assert.equal(calls.filter((call) => call.url.endsWith("/invitations")).length, 2);
});

test("does not spend a quota slot on an existing member or pending invitation", async (t) => {
  const calls = mockUpstreams(t, { membershipState: "active" });
  const env = environment();
  assert.equal(result(await finish(env, await begin(env), 5)), "already_member");
  assert.equal(env.DB.sqlite.prepare("SELECT COUNT(*) AS count FROM invitation_attempts").get().count, 0);
  assert.equal(calls.filter((call) => call.url.endsWith("/invitations")).length, 0);
});

test("keeps a reservation after an uncertain invitation failure", async (t) => {
  const calls = mockUpstreams(t, { inviteFails: true });
  const env = environment();
  assert.equal(result(await finish(env, await begin(env), 7)), "failed");
  assert.equal(result(await finish(env, await begin(env), 7)), "limit");
  assert.equal(calls.filter((call) => call.url.endsWith("/invitations")).length, 1);
  assert.equal(env.DB.sqlite.prepare("SELECT status FROM invitation_attempts").get().status, "failed");
});
