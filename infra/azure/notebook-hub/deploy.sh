#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: RESOURCE_GROUP LOCATION [--apply]" >&2
  echo "Required env: SSH_PUBLIC_KEY_FILE" >&2
  exit 2
fi

resource_group="$1"
location="$2"
apply_flag="${3:-}"
vm_name="${VM_NAME:-thesis-notebooks}"
vm_size='Standard_B2ats_v2'
admin_username="${ADMIN_USERNAME:-azureuser}"
ssh_public_key_file="${SSH_PUBLIC_KEY_FILE:?Set SSH_PUBLIC_KEY_FILE to a public .pub file}"
template="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/main.bicep"

[[ "$apply_flag" == "" || "$apply_flag" == "--apply" ]] || { echo "The only optional flag is --apply." >&2; exit 2; }
[[ -r "$ssh_public_key_file" ]] || { echo "Cannot read SSH public key: $ssh_public_key_file" >&2; exit 1; }
command -v az >/dev/null 2>&1 || { echo "Azure CLI (az) is required." >&2; exit 1; }
az account show >/dev/null || { echo "Run az login and select the intended subscription first." >&2; exit 1; }
[[ "$(az group exists --name "$resource_group" --output tsv)" == "true" ]] || {
  echo "Create and review resource group '$resource_group' before running this deployment script." >&2
  exit 1
}

ssh_public_key="$(cat "$ssh_public_key_file")"
az deployment group validate \
  --resource-group "$resource_group" \
  --template-file "$template" \
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key" \
  --output table
az deployment group what-if \
  --resource-group "$resource_group" \
  --template-file "$template" \
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key"

if [[ "$apply_flag" != "--apply" ]]; then
  echo "What-if only. The VM and two P6 disks may be covered by active student benefits; the static public IP and Key Vault operations consume the \$100 student credit. Confirm remaining credit/expiry, keep the spending limit, and do not upgrade to Pay-As-You-Go before --apply."
  exit 0
fi

if [[ "${AZURE_STUDENT_FREE_LIMITS_CONFIRMED:-}" != "yes" ]]; then
  echo "Refusing to apply. Check that the VM/disk benefits are active, confirm sufficient remaining Azure for Students credit for the public IP and Key Vault, and set AZURE_STUDENT_FREE_LIMITS_CONFIRMED=yes." >&2
  exit 1
fi

az deployment group create \
  --resource-group "$resource_group" \
  --template-file "$template" \
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key" \
  --query '{vmName:properties.outputs.vmName.value, publicIp:properties.outputs.publicIp.value, publicFqdn:properties.outputs.publicFqdn.value, persistentDiskName:properties.outputs.persistentDiskName.value, keyVaultName:properties.outputs.keyVaultName.value}' \
  --output table
