interface Env {
  DB: D1Database;
  IP_LIMITER: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  GITHUB_ORG: string;
  APP_ORIGIN: string;
  TURNSTILE_SITE_KEY: string;
  INVITES_ENABLED: string;
  DAILY_INVITE_LIMIT: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_TOKEN?: string;
  TURNSTILE_SECRET?: string;
}

const COOKIE = "__Host-chatinsight_oauth";
const STATE_LIFETIME = 10 * 60;
const RETRY_INTERVAL = 7 * 24 * 60 * 60;
const API_VERSION = "2022-11-28";
const NO_CACHE = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" };

function json(value: unknown, status = 200, headers: HeadersInit = {}): Response {
  return Response.json(value, { status, headers: { ...NO_CACHE, ...headers } });
}

function isConfigured(env: Env, request: Request): boolean {
  try {
    const origin = new URL(env.APP_ORIGIN);
    return env.INVITES_ENABLED === "true" && origin.origin === env.APP_ORIGIN &&
      (origin.protocol === "https:" || origin.hostname === "localhost") &&
      new URL(request.url).origin === env.APP_ORIGIN &&
      Boolean(env.GITHUB_ORG && env.TURNSTILE_SITE_KEY && env.GITHUB_CLIENT_ID &&
        env.GITHUB_CLIENT_SECRET && env.GITHUB_TOKEN && env.TURNSTILE_SECRET && env.DB && env.IP_LIMITER);
  } catch {
    return false;
  }
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function randomToken(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(32)));
}

async function digest(value: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}

function cookieValue(request: Request): string | undefined {
  return request.headers.get("Cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
}

function cookie(value: string, maxAge: number): string {
  return `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
}

function redirectResult(env: Env, result: string): Response {
  return new Response(null, {
    status: 303,
    headers: { ...NO_CACHE, Location: `${env.APP_ORIGIN}/join?result=${result}`, "Set-Cookie": cookie("", 0) },
  });
}

async function withinRateLimit(request: Request, env: Env, action: string): Promise<boolean> {
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip) return false;
  return (await env.IP_LIMITER.limit({ key: `${action}:${ip}` })).success;
}

async function verifyTurnstile(request: Request, env: Env, token: string): Promise<boolean> {
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET!, response: token });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body, signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return false;
  const result = await response.json<{ success: boolean; hostname?: string; action?: string }>();
  return result.success === true && result.hostname === new URL(env.APP_ORIGIN).hostname && result.action === "join";
}

async function readSmallJson(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing request body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > 4096) {
      await reader.cancel();
      throw new Error("Request body too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function start(request: Request, env: Env): Promise<Response> {
  if (request.headers.get("Origin") !== env.APP_ORIGIN ||
      !request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "invalid_request" }, 403);
  }
  if (!await withinRateLimit(request, env, "start")) return json({ error: "rate_limited" }, 429);
  if (Number(request.headers.get("Content-Length") || 0) > 4096) return json({ error: "invalid_request" }, 400);
  let body: { token?: unknown };
  try {
    body = await readSmallJson(request) as { token?: unknown };
  } catch {
    return json({ error: "invalid_request" }, 400);
  }
  if (typeof body?.token !== "string" || body.token.length === 0 || body.token.length > 2048 ||
      !await verifyTurnstile(request, env, body.token)) {
    return json({ error: "verification_failed" }, 400);
  }

  const state = randomToken();
  const browser = randomToken();
  const verifier = randomToken();
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM oauth_states WHERE expires_at < ?").bind(now),
    env.DB.prepare("INSERT INTO oauth_states (state_hash, browser_hash, code_verifier, expires_at) VALUES (?, ?, ?, ?)")
      .bind(await digest(state), await digest(browser), verifier, now + STATE_LIFETIME),
  ]);

  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID!,
    redirect_uri: `${env.APP_ORIGIN}/api/auth/callback`,
    scope: "read:user",
    state,
    code_challenge: await digest(verifier),
    code_challenge_method: "S256",
  }).toString();
  return json({ url: url.toString() }, 200, { "Set-Cookie": cookie(browser, STATE_LIFETIME) });
}

async function callback(request: Request, env: Env): Promise<Response> {
  if (!await withinRateLimit(request, env, "callback")) return redirectResult(env, "rate_limited");
  const url = new URL(request.url);
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  const browser = cookieValue(request) || "";
  if (!/^[A-Za-z0-9_-]{43}$/.test(state) || !/^[A-Za-z0-9_-]{43}$/.test(browser)) {
    return redirectResult(env, "invalid_session");
  }

  // DELETE ... RETURNING consumes a state once, even when callbacks race.
  const session = await env.DB.prepare(
    "DELETE FROM oauth_states WHERE state_hash = ? AND browser_hash = ? AND expires_at >= ? RETURNING code_verifier",
  ).bind(await digest(state), await digest(browser), Math.floor(Date.now() / 1000))
    .first<{ code_verifier: string }>();
  if (!session) return redirectResult(env, "invalid_session");
  if (!code || code.length > 256) return redirectResult(env, "cancelled");

  const exchange = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code,
      redirect_uri: `${env.APP_ORIGIN}/api/auth/callback`, code_verifier: session.code_verifier,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!exchange.ok) return redirectResult(env, "failed");
  const authorization = await exchange.json<{ access_token?: string }>();
  if (!authorization.access_token) return redirectResult(env, "failed");

  const userResponse = await fetch("https://api.github.com/user", {
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${authorization.access_token}`,
      "User-Agent": "ChatInsight-Invite", "X-GitHub-Api-Version": API_VERSION },
    signal: AbortSignal.timeout(10000),
  });
  if (!userResponse.ok) return redirectResult(env, "failed");
  const user = await userResponse.json<{ id?: number; login?: string; type?: string }>();
  if (!Number.isSafeInteger(user.id) || !user.id || user.id < 1 ||
      typeof user.login !== "string" || !/^[a-zA-Z0-9-]{1,39}$/.test(user.login) || user.type !== "User") {
    return redirectResult(env, "failed");
  }

  // Existing members and pending invitees do not need another invitation.
  // Check before reserving quota, using the service token only on the server.
  const membership = await fetch(
    `https://api.github.com/orgs/${encodeURIComponent(env.GITHUB_ORG)}/memberships/${encodeURIComponent(user.login)}`,
    { headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      "User-Agent": "ChatInsight-Invite", "X-GitHub-Api-Version": API_VERSION },
    signal: AbortSignal.timeout(10000) },
  );
  if (membership.ok) {
    const current = await membership.json<{ state?: string }>();
    if (current.state === "active") return redirectResult(env, "already_member");
    if (current.state === "pending") return redirectResult(env, "pending");
    return redirectResult(env, "failed");
  }
  if (membership.status !== 404) return redirectResult(env, "failed");

  const now = Math.floor(Date.now() / 1000);
  const utcDayStart = Math.floor(now / 86400) * 86400;
  const limit = Number(env.DAILY_INVITE_LIMIT);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) return redirectResult(env, "unavailable");

  // The conditional INSERT is one atomic SQLite statement: it reserves the daily
  // slot and the user's seven-day cooldown before the external GitHub request.
  const reservation = await env.DB.prepare(`
    INSERT INTO invitation_attempts (github_user_id, github_login, created_at, status)
    SELECT ?, ?, ?, 'processing'
    WHERE NOT EXISTS (
      SELECT 1 FROM invitation_attempts WHERE github_user_id = ? AND created_at > ?
    ) AND (SELECT COUNT(*) FROM invitation_attempts WHERE created_at >= ? AND created_at < ?) < ?
    RETURNING id
  `).bind(user.id, user.login, now, user.id, now - RETRY_INTERVAL, utcDayStart, utcDayStart + 86400, limit)
    .first<{ id: number }>();
  if (!reservation) return redirectResult(env, "limit");

  let status = "failed";
  let invitationId: number | null = null;
  try {
    const invite = await fetch(`https://api.github.com/orgs/${encodeURIComponent(env.GITHUB_ORG)}/invitations`, {
      method: "POST",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "User-Agent": "ChatInsight-Invite", "X-GitHub-Api-Version": API_VERSION, "Content-Type": "application/json" },
      body: JSON.stringify({ invitee_id: user.id, role: "direct_member" }),
      signal: AbortSignal.timeout(10000),
    });
    if (invite.status === 201) {
      const created = await invite.json<{ id?: number }>();
      status = "sent";
      invitationId = Number.isSafeInteger(created.id) ? created.id! : null;
    }
  } catch {
    // A timeout may still have sent the invitation; keep the reservation and
    // cooldown rather than retrying an operation with an unknown outcome.
  }
  await env.DB.prepare("UPDATE invitation_attempts SET status = ?, github_invitation_id = ? WHERE id = ?")
    .bind(status, invitationId, reservation.id).run();
  return redirectResult(env, status === "sent" ? "sent" : "failed");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (!path.startsWith("/api/")) return new Response("Not found", { status: 404 });
    if (path === "/api/config" && request.method === "GET") {
      return json({ enabled: isConfigured(env, request), siteKey: isConfigured(env, request) ? env.TURNSTILE_SITE_KEY : "" });
    }
    if (!isConfigured(env, request)) return json({ error: "unavailable" }, 503);
    try {
      if (path === "/api/auth/start" && request.method === "POST") return await start(request, env);
      if (path === "/api/auth/callback" && request.method === "GET") return await callback(request, env);
      return json({ error: "not_found" }, 404);
    } catch {
      return path === "/api/auth/callback" ? redirectResult(env, "failed") : json({ error: "unavailable" }, 503);
    }
  },
};
