#!/usr/bin/env python3
"""
Chaoleme 官网一键部署到腾讯云（wong 身份，免密 SSH）。

职责只有一个：官网更新后构建并推送到服务器静态目录。
保留现有文件和证书验证目录，发布前备份线上目录，最后原子替换首页。

用法：
  python scripts/deploy.py                # pnpm 构建 + 上传
  python scripts/deploy.py --no-build     # 跳过构建，直接上传现有 dist/
  python scripts/deploy.py --no-upload    # 只构建不上传

SSH：
  - 默认走本地 ~/.ssh/config 别名 chaoleme-tencent
  - 脚本内不出现 IP / 用户名 / 密钥路径 / 密码
  - 需要在 ~/.ssh/config 中配置对应别名；也可用 --ssh-host 指定其他别名

依赖：
  python3 -m venv .venv-deploy
  .venv-deploy/bin/pip install -r scripts/requirements-deploy.txt
  .venv-deploy/bin/python scripts/deploy.py
"""

from __future__ import annotations

import argparse
import os
import shlex
import shutil
import subprocess
import tarfile
import tempfile
import time
import uuid
from pathlib import Path

from fabric import Connection
from invoke.exceptions import CommandTimedOut, Failure

REPO_ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = REPO_ROOT / "dist"
REMOTE_WEB_DIR = "/home/wong/Desktop/Application/ChaolemeSite/web"
REMOTE_SITE_DIR = "/home/wong/Desktop/Application/ChaolemeSite"
SSH_ALIAS = "chaoleme-tencent"

SSH_CONNECT_ATTEMPTS = 5
SSH_CONNECT_RETRY_SECONDS = 2

EXCLUDES = (
    ".DS_Store",
    "*.log",
)


class DeployError(RuntimeError):
    pass


def default_ssh_host() -> str:
    config = Path.home() / ".ssh" / "config"
    if config.exists():
        for line in config.read_text(encoding="utf-8", errors="ignore").splitlines():
            stripped = line.strip()
            if stripped.lower().startswith("host ") and "chaoleme-tencent" in stripped.split()[1:]:
                return "chaoleme-tencent"
    return "chaoleme"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Chaoleme 官网部署到腾讯云")
    parser.add_argument("--no-build", action="store_true", help="跳过本地构建，直接上传现有 dist/")
    parser.add_argument("--no-upload", action="store_true", help="只构建，不上传")
    parser.add_argument("--ssh-host", default=default_ssh_host(), help="SSH 配置别名（默认自动匹配 chaoleme-tencent 或 chaoleme）")
    return parser.parse_args()


def run_local(command: list[str], cwd: Path) -> None:
    print(f"  $ {' '.join(shlex.quote(part) for part in command)}")
    subprocess.run(command, cwd=cwd, check=True)


def build_frontend() -> None:
    print("\n== 构建官网前端 ==")
    pnpm = shutil.which("pnpm")
    if not pnpm:
        raise DeployError("找不到 pnpm，请先安装 Node.js 和 pnpm")
    run_local([pnpm, "install", "--frozen-lockfile"], REPO_ROOT)
    run_local([pnpm, "build"], REPO_ROOT)
    if not (DIST_DIR / "index.html").exists():
        raise DeployError(f"前端产物不存在：{DIST_DIR / 'index.html'}")
    print(f"  构建产物：{DIST_DIR}")


def connect(host: str) -> Connection:
    return Connection(
        host=host,
        connect_kwargs={"timeout": 10, "banner_timeout": 10, "auth_timeout": 10},
    )


def open_connection(host: str) -> Connection:
    last_error: Exception | None = None
    for attempt in range(1, SSH_CONNECT_ATTEMPTS + 1):
        conn = connect(host)
        try:
            conn.open()
            return conn
        except Exception as exc:
            last_error = exc
            try:
                conn.close()
            except Exception:
                pass
            if attempt < SSH_CONNECT_ATTEMPTS:
                print(f"  SSH 连接第 {attempt} 次失败，正在重试...")
                time.sleep(SSH_CONNECT_RETRY_SECONDS)
            else:
                break

    detail = str(last_error) if last_error else "未知错误"
    raise DeployError(f"SSH 连接失败：{detail}（请检查 ~/.ssh/config 中的对应配置）")


def run_remote(conn: Connection, command: str, *, cwd: str | None = None, hide: bool = False, warn: bool = False, timeout: int = 60) -> str:
    parts = []
    if cwd:
        parts.append(f"cd {shlex.quote(cwd)}")
    parts.append(command)
    remote_command = f"bash -lc {shlex.quote(' && '.join(parts))}"
    try:
        result = conn.run(remote_command, hide=hide, warn=warn, timeout=timeout, pty=False)
        if result.exited != 0 and not warn:
            raise DeployError(result.stderr.strip() or f"远程命令失败：{command}")
        return result.stdout or ""
    except CommandTimedOut as exc:
        if warn:
            return ""
        raise DeployError(f"远程命令超时：{command}") from exc
    except Failure as exc:
        if warn:
            return ""
        stderr = getattr(exc.result, "stderr", "") if getattr(exc, "result", None) else str(exc)
        raise DeployError(f"远程命令失败：{command}\n{stderr}") from exc


def exclude_match(rel_path: str) -> bool:
    import fnmatch

    normalized = rel_path.replace("\\", "/").lstrip("/")
    if normalized.startswith("./"):
        normalized = normalized[2:]
    normalized_dir = normalized if normalized.endswith("/") else f"{normalized}/"
    return any(
        fnmatch.fnmatch(normalized, pattern) or fnmatch.fnmatch(normalized_dir, pattern)
        for pattern in EXCLUDES
    )


def make_archive(source_dir: Path, name: str) -> Path:
    archive = Path(tempfile.gettempdir()) / f"{name}-{int(time.time())}.tar.gz"
    if archive.exists():
        archive.unlink()
    with tarfile.open(archive, "w:gz") as tar:
        for file in source_dir.rglob("*"):
            if not file.is_file():
                continue
            rel = str(file.relative_to(source_dir)).replace("\\", "/")
            if exclude_match(rel):
                continue
            tar.add(file, arcname=rel)
    return archive


def upload_static(conn: Connection) -> None:
    if not (DIST_DIR / "index.html").exists():
        raise DeployError(f"前端产物不存在：{DIST_DIR}，请先去掉 --no-build 构建")

    release_name = f"chaoleme-site-{int(time.time())}-{uuid.uuid4().hex[:8]}"
    release_dir = f"{REMOTE_SITE_DIR}/.releases/{release_name}"
    backup_path = f"{REMOTE_SITE_DIR}/backups/{release_name}-previous.tar.gz"
    archive = make_archive(DIST_DIR, release_name)
    remote_archive = f"/tmp/{archive.name}"
    try:
        print("\n== 上传官网静态文件 ==")
        run_remote(conn, f"mkdir -p {shlex.quote(REMOTE_WEB_DIR)}", hide=True)
        conn.put(str(archive), remote_archive)
        # Add new hashed assets first, then atomically switch index.html. Keep
        # existing assets for cached pages and .well-known for certificate renewal.
        remote_script = f'''set -euo pipefail
release={shlex.quote(release_dir)}
web={shlex.quote(REMOTE_WEB_DIR)}
backup={shlex.quote(backup_path)}
archive={shlex.quote(remote_archive)}
mkdir -p "$release" "$(dirname "$backup")"
tar -xzf "$archive" -C "$release"
test -s "$release/index.html"
tar -czf "$backup" -C "$web" .
python3 - "$release" "$web" <<'PY'
import os
import pathlib
import shutil
import sys

source, target = map(pathlib.Path, sys.argv[1:])
files = sorted(path for path in source.rglob('*') if path.is_file())
index = source / 'index.html'
files.remove(index)
files.append(index)
for path in files:
    destination = target / path.relative_to(source)
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_name('.' + destination.name + '.deploy-tmp')
    shutil.copy2(path, temporary)
    os.replace(temporary, destination)
PY
rm -f "$archive"
'''
        run_remote(
            conn,
            remote_script,
            hide=True,
            timeout=120,
        )
        print(f"  已发布到：{REMOTE_WEB_DIR}")
        print(f"  线上备份：{backup_path}")
    finally:
        archive.unlink(missing_ok=True)


def remote_probe(conn: Connection) -> None:
    print("\n== 远端状态 ==")
    output = run_remote(
        conn,
        f"hostname; whoami; "
        f"ls -la {shlex.quote(REMOTE_WEB_DIR)} | head -20",
        hide=True,
        warn=True,
    )
    print(output.strip())


def main() -> None:
    args = parse_args()

    if args.no_build:
        print("== 跳过构建，使用现有 dist/ ==")
    else:
        build_frontend()

    if args.no_upload:
        print("\n跳过上传。")
        return

    print(f"\n== 连接服务器 {args.ssh_host}（免密） ==")
    conn = open_connection(args.ssh_host)
    try:
        upload_static(conn)
        remote_probe(conn)
        print("\n部署完成")
    finally:
        conn.close()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n已取消")
        raise SystemExit(130)
    except Exception as exc:
        print(f"\n部署失败：{exc}")
        raise SystemExit(1)
