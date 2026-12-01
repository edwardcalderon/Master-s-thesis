# Azure single-VM deployment

[Versión en español](app-vm.es.md).

This adds a single-VM Azure deployment for the independent Expo App. It creates a dedicated resource group containing one Ubuntu 24.04 VM, its virtual network/NIC/NSG, a static public IP, and a Key Vault. The VM's system-assigned identity can read the PocketBase and SMTP secrets from that vault. Docker Compose builds and runs the Expo web export inside PocketBase, with Caddy providing automatic HTTPS. The repository's existing F1 App Service deployment remains a separate optional experiment API.

The default VM size is `Standard_B2s` (2 vCPU, 4 GB RAM), with a 64 GB Standard SSD. A smaller SKU can be selected through `AZURE_VM_SIZE` if it is available and appropriate for the student subscription. This stack does not create a separate database service, load balancer, NAT gateway, additional Azure App Service, or separate frontend host.

## Inspect and validate

The existing Azure IaC under `infra/azure/bicep` provisions the optional F1 experiment API, not the PocketBase database or Expo App. This VM deployment is independent. Its source of truth is:

- `main.bicep`: creates a resource group at subscription scope.
- `vm.bicep`: creates the VM, static IP, NSG, VNet, Key Vault, and VM Key Vault read policy.
- `cloud-init.yaml`: installs Docker/Compose and prepares the deployment directory.
- `deploy-vm.sh`: loads secrets using the VM's managed identity, builds the image, and starts the public stack.
- `.github/workflows/ci.yml`: validates Bicep and builds the app image for each push and pull request.
- `.github/workflows/provision-azure.yml`: provisions only when manually dispatched.
- `.github/workflows/deploy-azure.yml`: updates the VM on `main` or manual dispatch.

Provisioning is deliberately manual because it creates billable Azure resources. GitHub Actions authenticates with Entra OIDC and does not use a client secret. The OIDC identity needs permission to create resources at subscription scope (Contributor is sufficient; no role-assignment permission is needed because the VM's Key Vault read permission uses a vault access policy).

## Provision through GitHub Actions

Configure the repository variables documented in [`apps/app/README.md`](../../apps/app/README.md#single-vm-azure-deployment), then create this federated credential on the Entra app registration:

- Subject: `repo:edwardcalderon/Master-s-thesis:ref:refs/heads/main`
- Audience: `api://AzureADTokenExchange`
- Issuer: `https://token.actions.githubusercontent.com`

Run **Actions → Provision thesis app VM → Run workflow**. The output includes the resource group, VM, public IP, and Key Vault name. The subscription-scoped template reuses the same names on subsequent runs and is intended to update this deployment.

Then:

1. In the Azure portal, add your Entra account to the Key Vault access policy with `get`, `list`, and `set` secret permissions.
2. Run `KEY_VAULT_NAME=<returned-name> ./infra/azure/set-keyvault-secrets.sh` from a machine with Azure CLI and OpenSSL. Sign in with `az login` first. The script prompts for credentials without echoing them, writes temporary 0600 files, and stores their contents in Key Vault. It generates the PocketBase encryption key locally and sends it directly to Key Vault.
3. Create an `A` record for `APP_DOMAIN` with the returned public IP. Restrict `AZURE_ADMIN_SOURCE_CIDR` to the administrator's current public IPv4 `/32`.
4. After DNS resolves, run **Actions → Deploy thesis app to Azure VM**. The VM retrieves the required secrets through managed identity and deploys the current source commit.

If the GitHub OIDC deployment is not ready, the same template can be deployed with Azure CLI:

```bash
az login
az account set --subscription "$AZURE_SUBSCRIPTION_ID"
az deployment sub create \
  --name thesis-app-initial \
  --location "$AZURE_LOCATION" \
  --template-file infra/azure/main.bicep \
  --parameters \
    resourceGroupName="$AZURE_RESOURCE_GROUP" \
    location="$AZURE_LOCATION" \
    vmName="$AZURE_VM_NAME" \
    sshPublicKey="$(cat ~/.ssh/id_ed25519.pub)" \
    adminSourceCidr="$AZURE_ADMIN_SOURCE_CIDR" \
    appDomain="$APP_DOMAIN" \
    acmeEmail="$APP_ACME_EMAIL"
```

## Network and secrets

The NSG allows inbound HTTP/HTTPS and restricts SSH to `AZURE_ADMIN_SOURCE_CIDR`. PocketBase listens only on the private Compose network. Caddy restricts the PocketBase admin UI and superuser API paths to the same CIDR; superuser credentials are also required. The app and user OTP endpoints are public over HTTPS.

The VM identity can read secrets but cannot write them. Required secret names are `pb-admin-email`, `pb-admin-password`, `pb-encryption-key`, `smtp-host`, `smtp-port`, and `smtp-from`. The encryption secret must stay exactly 32 characters so PocketBase can encrypt persisted SMTP settings. Optional SMTP secrets are `smtp-username`, `smtp-password`, `smtp-auth-method`, and `smtp-tls`. SMTP configuration is disabled if the encryption key is missing or invalid.

The subscription, region and VM quota, selected size, domain ownership, SMTP deliverability, and GitHub OIDC credential must be supplied by the account owner. Provision through GitHub only after the OIDC credential and repository variables are configured, or use an authenticated local Azure CLI session.
