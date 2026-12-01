#!/usr/bin/env bash
set -euo pipefail

: "${KEY_VAULT_NAME:?Set KEY_VAULT_NAME to the value returned by the provision workflow}"
command -v az >/dev/null || { echo 'Install Azure CLI and run az login first.' >&2; exit 1; }
command -v openssl >/dev/null || { echo 'OpenSSL is required to generate the PocketBase encryption key.' >&2; exit 1; }

read -r -p 'PocketBase administrator email: ' admin_email
read -r -s -p 'PocketBase administrator password (12+ characters): ' admin_password
printf '\n'
if [[ ${#admin_password} -lt 12 ]]; then
  echo 'The administrator password must contain at least 12 characters.' >&2
  exit 1
fi

read -r -p 'SMTP host: ' smtp_host
read -r -p 'SMTP port [587]: ' smtp_port
smtp_port=${smtp_port:-587}
read -r -p 'SMTP username (leave blank if your relay has no auth): ' smtp_username
read -r -s -p 'SMTP password (leave blank if your relay has no auth): ' smtp_password
printf '\n'
read -r -p 'SMTP sender email address: ' smtp_from
read -r -p 'SMTP auth method [PLAIN]: ' smtp_auth_method
smtp_auth_method=${smtp_auth_method:-PLAIN}
if [[ ! "$smtp_port" =~ ^[0-9]{1,5}$ ]] || (( 10#$smtp_port < 1 || 10#$smtp_port > 65535 )); then
  echo 'SMTP port must be between 1 and 65535.' >&2
  exit 1
fi
if [[ "$smtp_auth_method" != 'PLAIN' && "$smtp_auth_method" != 'LOGIN' ]]; then
  echo 'SMTP auth method must be PLAIN or LOGIN.' >&2
  exit 1
fi
if [[ -z "$admin_email" || -z "$smtp_host" || -z "$smtp_from" ]]; then
  echo 'PocketBase admin email, SMTP host, and sender email are required.' >&2
  exit 1
fi
read -r -p 'Use implicit TLS (port 465)? [y/N]: ' implicit_tls
smtp_tls=false
if [[ "$implicit_tls" =~ ^[Yy]$ ]]; then smtp_tls=true; fi

set_secret() {
  local name="$1"
  local value="$2"
  local temp_file
  temp_file=$(mktemp)
  chmod 0600 "$temp_file"
  printf '%s' "$value" > "$temp_file"
  if ! az keyvault secret set \
    --vault-name "$KEY_VAULT_NAME" \
    --name "$name" \
    --file "$temp_file" \
    --query id \
    --output tsv >/dev/null; then
    rm -f "$temp_file"
    return 1
  fi
  rm -f "$temp_file"
}

set_secret pb-admin-email "$admin_email"
set_secret pb-admin-password "$admin_password"
set_secret pb-encryption-key "$(openssl rand -hex 16)"
set_secret smtp-host "$smtp_host"
set_secret smtp-port "$smtp_port"
set_secret smtp-from "$smtp_from"
set_secret smtp-auth-method "$smtp_auth_method"
set_secret smtp-tls "$smtp_tls"
if [[ -n "$smtp_username" ]]; then set_secret smtp-username "$smtp_username"; fi
if [[ -n "$smtp_password" ]]; then set_secret smtp-password "$smtp_password"; fi

unset admin_password smtp_password
echo 'PocketBase administrator and SMTP settings have been stored in Azure Key Vault.'
