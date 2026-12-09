#!/usr/bin/env bash
set -euo pipefail

key_vault_name="$(cat /etc/thesis-notebook-hub/keyvault-name)"
[[ "$key_vault_name" =~ ^[a-z0-9-]{3,24}$ ]] || {
  echo "The configured Key Vault name is invalid." >&2
  exit 1
}

token_payload="$(curl --fail --silent --show-error \
  --header 'Metadata: true' \
  --get \
  --data-urlencode 'api-version=2018-02-01' \
  --data-urlencode 'resource=https://vault.azure.net' \
  'http://169.254.169.254/metadata/identity/oauth2/token')"
access_token="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])' <<<"$token_payload")"
unset token_payload

get_secret() {
  local name="$1"
  curl --fail --silent --show-error \
    --header "Authorization: Bearer ${access_token}" \
    "https://${key_vault_name}.vault.azure.net/secrets/${name}?api-version=7.4" \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["value"])'
}

domain="$(get_secret hub-domain)"
github_client_id="$(get_secret github-client-id)"
github_client_secret="$(get_secret github-client-secret)"
allowed_users="$(get_secret allowed-users)"
admin_users="$(get_secret admin-users)"
crypt_key="$(get_secret crypt-key)"
unset access_token

[[ "$domain" =~ ^[A-Za-z0-9.-]+$ && "$domain" != .* && "$domain" != *. ]] || {
  echo "The configured Hub hostname is invalid." >&2
  exit 1
}
[[ -n "$github_client_id" && -n "$github_client_secret" && -n "$allowed_users" && -n "$admin_users" ]] || {
  echo "One or more required Hub secrets are empty." >&2
  exit 1
}
[[ "$crypt_key" =~ ^[a-fA-F0-9]{64}$ ]] || {
  echo "The Hub crypt key must contain 64 hexadecimal characters." >&2
  exit 1
}
repo_dir=/srv/thesis
if [[ ! -d "${repo_dir}/.git" ]]; then
  git clone --depth 1 https://github.com/edwardcalderon/Master-s-thesis.git "$repo_dir"
else
  git -C "$repo_dir" fetch --depth 1 origin main
  git -C "$repo_dir" reset --hard FETCH_HEAD
fi

hub_dir="${repo_dir}/infra/azure/notebook-hub"
install -d -o root -g root -m 0700 "$hub_dir"
env_file="${hub_dir}/.env"
client_secret_env_name=GITHUB_CLIENT_
client_secret_env_name+=SECRET
printf -v "$client_secret_env_name" '%s' "$github_client_secret"
export "$client_secret_env_name"
JUPYTERHUB_DOMAIN="$domain" \
GITHUB_CLIENT_ID="$github_client_id" \
JUPYTERHUB_ALLOWED_USERS="$allowed_users" \
JUPYTERHUB_ADMIN_USERS="$admin_users" \
JUPYTERHUB_CRYPT_KEY="$crypt_key" \
python3 - "$env_file" <<'PY'
import os
import sys


def compose_env_value(value):
    if "\n" in value or "\r" in value:
        raise SystemExit("Hub environment values must be single-line strings")
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"


names = (
    "JUPYTERHUB_DOMAIN",
    "GITHUB_CLIENT_ID",
    "GITHUB_CLIENT_SECRET",
    "JUPYTERHUB_ALLOWED_USERS",
    "JUPYTERHUB_ADMIN_USERS",
    "JUPYTERHUB_CRYPT_KEY",
)
env_fd = os.open(sys.argv[1], os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
os.fchmod(env_fd, 0o600)
with os.fdopen(env_fd, "w", encoding="utf-8") as env_file:
    for name in names:
        env_file.write(f"{name}={compose_env_value(os.environ[name])}\n")
os.chmod(sys.argv[1], 0o600)
PY
unset "$client_secret_env_name" domain github_client_id github_client_secret allowed_users admin_users crypt_key

cd "$hub_dir"
docker compose up --build --detach
echo "JupyterHub containers started. Inspect status through Azure Run Command; never print the .env file."
