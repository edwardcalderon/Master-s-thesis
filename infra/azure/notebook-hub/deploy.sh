#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: RESOURCE_GROUP LOCATION [--apply]" >&2
  echo "Required env: ADMIN_SOURCE_CIDR SSH_PUBLIC_KEY_FILE" >&2
  exit 2
fi

resource_group="$1"
location="$2"
apply_flag="${3:-}"
vm_name="${VM_NAME:-thesis-notebooks}"
vm_size="${VM_SIZE:-Standard_B2s_v2}"
admin_username="${ADMIN_USERNAME:-azureuser}"
admin_source_cidr="${ADMIN_SOURCE_CIDR:?Set ADMIN_SOURCE_CIDR to your public IP CIDR, e.g. x.x.x.x/32}"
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
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key" adminSourceCidr="$admin_source_cidr" \
  --output table
az deployment group what-if \
  --resource-group "$resource_group" \
  --template-file "$template" \
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key" adminSourceCidr="$admin_source_cidr"

if [[ "$apply_flag" != "--apply" ]]; then
  echo "What-if only. Review Azure resource SKUs and student credit, then pass --apply to create the VM and managed disk."
  exit 0
fi

az deployment group create \
  --resource-group "$resource_group" \
  --template-file "$template" \
  --parameters location="$location" vmName="$vm_name" vmSize="$vm_size" adminUsername="$admin_username" sshPublicKey="$ssh_public_key" adminSourceCidr="$admin_source_cidr" \
  --query '{vmName:properties.outputs.vmName.value, publicIp:properties.outputs.publicIp.value, publicFqdn:properties.outputs.publicFqdn.value, persistentDiskName:properties.outputs.persistentDiskName.value}' \
  --output table
