#!/usr/bin/env python3
"""
Chaoleme 官网一键部署到京东云（wong 身份，免密 SSH）。

职责只有一个：官网更新后构建并推送到服务器静态目录。
不做多应用、不配 Nginx（Nginx 由用户手动在服务器上改）、不做备份。

用法：
  python scripts/deploy.py                # pnpm 构建 + 上传
  python scripts/deploy.py --no-build     # 跳过构建，直接上传现有 dist/
  python scripts/deploy.py --no-upload    # 只构建不上传

SSH：
  - 走本地 ~/.ssh/config 别名 chaoleme-jd（wong@117.72.147.216）
  - 脚本内不出现 IP / 用户名 / 密钥路径 / 密码
  - 首次使用前先跑：bash scripts/setup-ssh.sh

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
from pathlib import Path

from fabric import Connection
from invoke.exceptions import CommandTimedOut, Failure

REPO_ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = REPO_ROOT / "dist"
REMOTE_WEB_DIR = "/home/wong/Desktop/Application/ChaolemeSite/web"
SSH_ALIAS = "chaoleme-jd"

SSH_CONNECT_ATTEMPTS = 5
SSH_CONNECT_RETRY_SECONDS = 2

EXCLUDES = (
    ".DS_Store",
    "*.log",
)


class DeployError(RuntimeError):
    pass


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Chaoleme 官网部署到京东云")
    parser.add_argument("--no-build", action="store_true", help="跳过本地构建，直接上传现有 dist/")
    parser.add_argument("--no-upload", action="store_true", help="只构建，不上传")
    return parser.parse_args()


def run_local(command: list[str], cwd: Path) -> None:
    print(f"  $ {' '.join(shlex.quote(part) for part in command)}")
    subprocess.run(command, cwd=cwd, check=True)


def build_frontend() -> None:
    print("\n== 构建官网前端 ==")
    run_local(["pnpm", "install"], REPO_ROOT)
    run_local(["pnpm", "build"], REPO_ROOT)
    if not (DIST_DIR / "index.html").exists():
        raise DeployError(f"前端产物不存在：{DIST_DIR / 'index.html'}")
    print(f"  构建产物：{DIST_DIR}")


def connect() -> Connection:
    return Connection(
        host=SSH_ALIAS,
        connect_kwargs={"timeout": 10, "banner_timeout": 10, "auth_timeout": 10},
    )


def open_connection() -> Connection:
    last_error: Exception | None = None
    for attempt in range(1, SSH_CONNECT_ATTEMPTS + 1):
        conn = connect()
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
    raise DeployError(f"SSH 连接失败：{detail}（先运行 bash scripts/setup-ssh.sh 配置免密）")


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

    archive = make_archive(DIST_DIR, "chaoleme-site")
    remote_archive = f"/tmp/{archive.name}"
    try:
        print("\n== 上传官网静态文件 ==")
        run_remote(conn, f"mkdir -p {shlex.quote(REMOTE_WEB_DIR)}", hide=True)
        conn.put(str(archive), remote_archive)
        # 清空旧文件（保留 . 与 ..），避免残留旧 assets
        run_remote(
            conn,
            f"find {shlex.quote(REMOTE_WEB_DIR)} -mindepth 1 -maxdepth 1 -exec rm -rf {{}} + && "
            f"tar -xzf {shlex.quote(remote_archive)} -C {shlex.quote(REMOTE_WEB_DIR)} && "
            f"rm -f {shlex.quote(remote_archive)}",
            hide=True,
            timeout=120,
        )
        print(f"  已发布到：{REMOTE_WEB_DIR}")
    finally:
        archive.unlink(missing_ok=True)


def remote_probe(conn: Connection) -> None:
    print("\n== 远端状态 ==")
    output = run_remote(
        conn,
        f"echo 'host=$(hostname)'; echo 'user=$(whoami)'; "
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

    print(f"\n== 连接服务器 {SSH_ALIAS}（免密） ==")
    conn = open_connection()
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
