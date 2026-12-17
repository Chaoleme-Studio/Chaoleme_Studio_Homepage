# ChatInsight GitHub 自动邀请

官网产品页的“申请体验”指向 Cloudflare Worker 的 `/join` 页面。访客完成 Turnstile 并用 GitHub 登录后，Worker 只向该 GitHub 账号发送 `XiangJieJiuJie` 组织普通成员邀请。访客接受邀请后才能访问组织仓库。

## 已使用的资源

- Worker：`chatinsight-invite`，地址为 <https://chatinsight-invite.chaoleme-official-site.workers.dev/join>。
- D1 数据库：`chatinsight-invitations`，表结构在 `migrations/0001_init.sql`。
- GitHub OAuth App：`ChatInsight Experience`，仅用于识别登录用户。回调地址为 Worker 的 `/api/auth/callback`。
- Turnstile：`ChatInsight invitations`，仅允许上述 Worker 域名。
- GitHub 组织：`XiangJieJiuJie`，默认仓库权限为 `Read`，普通成员不能在组织内创建仓库。组织和 ChatInsight 私有仓库允许私有 Fork，便于只读成员在自己的账号提出 PR。

组织默认 `Read` 是针对组织全部仓库的，不只是 ChatInsight。今后新增私有仓库时要先检查是否允许所有组织成员读取。Fork 是独立副本；即使之后收回 GitHub 访问权限，使用者之前下载到本地的代码仍在其设备上。

## 控制与日常维护

`wrangler.jsonc` 中的 `INVITES_ENABLED` 是总开关，设置为 `"false"` 后同时控制两件事：执行 `pnpm run deploy:invite` 可暂停 Worker 自动邀请，执行 `.venv-deploy\Scripts\python scripts\deploy.py` 重新发布官网会把 ChatInsight 产品页的“申请体验”按钮切换为“邮件预约”；设置为 `"true"` 并重新部署两者即可恢复。`DAILY_INVITE_LIMIT` 目前为 50，按 UTC 日历日计算（北京时间早上 8 点重置），服务最多允许配置为 50。每个 GitHub 账号 7 天内只能尝试一次；失败或状态不明的尝试也会计入限额，以避免重复发送。GitHub 自身还会按滚动 24 小时限制邀请数量，两种限额的重置时间不同。

服务在 D1 中保存 GitHub 用户 ID、用户名、申请时间、处理状态及 GitHub 邀请 ID，用于防重复和限额。记录不会自动清理；如果需要设定保留期限，应先考虑清理记录对 7 天限制的影响。

`GITHUB_TOKEN`、`GITHUB_CLIENT_SECRET` 和 `TURNSTILE_SECRET` 只存放在 Cloudflare Worker Secrets 中，不放进代码或前端。当前服务令牌于 **2027 年 11 月 15 日**到期：届时生成属于目标组织、具有组织 `Members: Read and write` 权限的新 Fine-grained PAT，然后运行 `pnpm exec wrangler secret put GITHUB_TOKEN`，根据提示输入新令牌。该组织成员管理权限可发邀请，也可执行其他成员管理操作，应严格保管；它不是给访客的仓库权限。仓库代码权限未授予该令牌。

## 构建、测试与部署

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm exec wrangler d1 migrations apply chatinsight-invitations --remote
pnpm exec wrangler deploy
```

`pnpm run deploy:invite` 会构建并部署 Worker。Cloudflare 登录使用 `pnpm exec wrangler login`。首次部署或更换账户时，确认 Worker、D1 ID、Turnstile 域名、OAuth 回调地址与 `wrangler.jsonc` 一致。

官网使用腾讯云服务器，SSH 别名为 `chaoleme`。`.env.production` 中的 `VITE_INVITE_URL` 配置 ChatInsight 按钮指向 Worker。不要把 `.dev.vars`、令牌或 OAuth 客户端密钥提交到仓库。

在 Windows 上，首次使用官网部署脚本需要创建 Python 环境并安装依赖，后续直接执行最后一行即可：

```powershell
python -m venv .venv-deploy
.venv-deploy\Scripts\python -m pip install -r scripts\requirements-deploy.txt
.venv-deploy\Scripts\python scripts\deploy.py
```

脚本会先构建并备份旧站点，保留 `.well-known` 和旧的哈希资源，再切换首页。

当前 IP 官网使用 HTTP，不具备 HTTPS 的传输加密；GitHub 授权和邀请页面使用 Worker 的 HTTPS 地址。`workers.dev` 在不同网络上的可访问性可能不同：部署时当前 Edge 可以访问，但腾讯云服务器直接访问该域名超时，分享前应请实际访客确认能打开。

## 验证

使用未加入目标组织的 GitHub 测试账号访问邀请页，完成验证和授权后，确认 GitHub 通知中收到组织邀请；接受后确认可以访问 ChatInsight、创建 Issue、通过私有 Fork 提 PR，但不能向原仓库直接推送，也不能在组织中新建仓库。若看不到邀请，先确认 GitHub 组织的邀请额度、账号电子邮件、令牌有效期和 Worker 日志；不要在日志中输出任何凭据。
