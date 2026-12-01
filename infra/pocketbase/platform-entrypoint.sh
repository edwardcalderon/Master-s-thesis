#!/bin/sh
set -eu

load_secret() {
  secret_name="$1"
  variable_name="$2"
  secret_file="/run/secrets/${secret_name}"

  if [ -s "$secret_file" ]; then
    value=$(cat "$secret_file")
    export "${variable_name}=${value}"
  fi
}

load_secret pb_admin_email PB_ADMIN_EMAIL
load_secret pb_admin_password PB_ADMIN_PASSWORD
load_secret pb_encryption_key PB_ENCRYPTION_KEY
load_secret smtp_host SMTP_HOST
load_secret smtp_port SMTP_PORT
load_secret smtp_username SMTP_USERNAME
load_secret smtp_password SMTP_PASSWORD
load_secret smtp_from SMTP_FROM
load_secret smtp_auth_method SMTP_AUTH_METHOD
load_secret smtp_tls SMTP_TLS

PB_ENCRYPTION_KEY=${PB_ENCRYPTION_KEY:-}
if [ -n "${SMTP_HOST:-}" ] && [ "${#PB_ENCRYPTION_KEY}" -ne 32 ]; then
  echo "PocketBase SMTP is disabled because PB_ENCRYPTION_KEY must contain 32 characters." >&2
  unset SMTP_HOST SMTP_PASSWORD
fi

exec /usr/local/bin/entrypoint.sh "$@"
