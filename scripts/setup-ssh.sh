#!/usr/bin/env bash
#
# 为京东云服务器配置免密 SSH（以 wong 身份）。
#
#   1. 生成密钥 ~/.ssh/chaoleme-jdcloud-117_72_147_216（ed25519，无口令）
#      命名规则：chaoleme（公司）_ jdcloud（京东云）_ 服务器 IP 结尾，一眼可认。
#   2. ssh-copy-id 推送公钥到 wong@117.72.147.216（交互输入一次 wong 密码）
#   3. 写入 ~/.ssh/config 别名 chaoleme-jd（幂等：重复运行会先删旧块）
#   4. 用别名免密测试连接
#
# 用法：
#   bash scripts/setup-ssh.sh
#
set -euo pipefail

SERVER_HOST="117.72.147.216"
SERVER_USER="wong"
ALIAS_NAME="chaoleme-jd"
KEY_PATH="$HOME/.ssh/chaoleme-jdcloud-117_72_147_216"
PUB_KEY_PATH="${KEY_PATH}.pub"
SSH_CONFIG="$HOME/.ssh/config"

# ---- 1. 生成密钥（幂等） ----
if [[ -f "$KEY_PATH" ]]; then
  echo "==> 密钥已存在，跳过生成：$KEY_PATH"
else
  echo "==> 生成 ed25519 密钥：$KEY_PATH"
  ssh-keygen -t ed25519 -C "chaoleme-jdcloud-$(date +%Y%m%d)" -f "$KEY_PATH" -N ""
  chmod 600 "$KEY_PATH"
fi

# ---- 2. 推送公钥到服务器（幂等：可直连则跳过） ----
echo "==> 检查免密是否已可用..."
if ssh -o BatchMode=yes -o ConnectTimeout=10 "${ALIAS_NAME}" 'true' 2>/dev/null; then
  echo "==> 免密已可用，跳过 ssh-copy-id"
else
  echo "==> 复制公钥到 ${SERVER_USER}@${SERVER_HOST}（将提示输入 wong 密码）"
  ssh-copy-id -i "${PUB_KEY_PATH}" -o IdentitiesOnly=yes "${SERVER_USER}@${SERVER_HOST}"
fi

# ---- 3. 写入 ~/.ssh/config 别名（幂等：先删旧块再追加） ----
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
touch "$SSH_CONFIG"
chmod 600 "$SSH_CONFIG"

if grep -qE "^Host[[:space:]]+${ALIAS_NAME}([[:space:]]|$)" "$SSH_CONFIG"; then
  echo "==> 已有别名 ${ALIAS_NAME}，移除旧块后重写"
  awk -v alias="$ALIAS_NAME" '
    $1 == "Host" && $2 == alias { skip = 1; next }
    $1 == "Host" && $2 != alias { skip = 0 }
    !skip { print }
  ' "$SSH_CONFIG" > "$SSH_CONFIG.tmp"
  mv "$SSH_CONFIG.tmp" "$SSH_CONFIG"
fi

cat >> "$SSH_CONFIG" <<EOF

# Chaoleme 京东云（117.72.147.216）
Host ${ALIAS_NAME}
    HostName ${SERVER_HOST}
    Port 22
    User ${SERVER_USER}
    IdentityFile ${KEY_PATH}
    IdentitiesOnly yes
    ServerAliveInterval 60
    ServerAliveCountMax 3
EOF

# ---- 4. 免密测试 ----
echo "==> 免密测试：ssh ${ALIAS_NAME}"
ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=10 \
    "${ALIAS_NAME}" 'hostname && whoami'

echo
echo "完成。部署脚本将使用别名：${ALIAS_NAME}"
