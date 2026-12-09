# Persistent thesis notebook workspace on Azure

This is a deployment scaffold for a **separate, authenticated JupyterHub**. The public
thesis site embeds JupyterLite, which runs Python in each reader's browser. This Hub is
for private, persistent authoring work; it is not embedded in the public page and does
not serve anonymous notebook execution.

## Layout

- Azure Linux VM dedicated to this service; it does not share the PocketBase or F1 API VM.
- A separate managed SSD data disk stores Docker's data root, the JupyterHub database,
  Caddy's certificate state, and Docker named volumes used as per-user workspaces.
- JupyterHub runs in Docker. GitHub OAuth is restricted to explicit usernames in
  `JUPYTERHUB_ALLOWED_USERS`; at least one allowed user is an admin.
- DockerSpawner gives each user a separate container and persistent named work volume.
  Containers have a 2 GiB memory limit and one-CPU limit.
- Caddy terminates HTTPS. The NSG exposes ports 80/443; SSH is disabled and no SSH
  ingress rule exists. Administrators use Azure Portal Run Command with their Azure
  RBAC identity. Hub port 8000 and the Docker API are not exposed publicly.
- Reference notebooks and the hash-pinned anonymous reproduction capsule are baked
  read-only into the single-user image under `/opt/tesis`; personal edits and run
  outputs belong under `~/work` on the managed data disk.
- The single-user image includes Python 3.12, `ipywidgets`, and base R so the archived
  reproduction runner can check its source manifest and regenerate its deterministic
  artifacts without installing packages at run time.

The JupyterHub container must access the Docker socket to create per-user containers.
That gives the Hub process host-level Docker control, so this scaffold is for a
dedicated, allowlisted service with trusted users, not a public multi-tenant service.

## Student credit and free-service limits

The template is pinned to `chilecentral` and `Standard_B2ats_v2`. The Azure for Students
offer currently lists up to 750 monthly Linux VM hours for eligible students during
the 12-month offer period. This template uses one VM and the two 64-GiB P6 managed disks
listed by the Microsoft Free Account VM offer. One VM running for a full 31-day month
uses 744 hours, within the 750-hour allowance. Verify these benefits are active and
available in this subscription before applying.

`Standard_B2ats_v2` has 2 vCPUs and 1 GiB of RAM ([Azure VM size specs](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/general-purpose/basv2-series)).
A 2-GiB swap file on the already included workspace disk helps with short memory spikes,
but can be slow and cannot make large simulations fit reliably. JupyterHub limits the
server to one active user. Treat this as a lightweight interactive lab; large runs may
need a different compute environment.

Azure's static public IPv4 address is billed even when the VM is deallocated. Key Vault
secret operations and internet egress above the first 100 GB/month can also consume
credit. These non-free items use the Azure for Students $100 credit, valid for 12 months.
Azure disables the subscription and its services when the credit is exhausted or expires.
Do not upgrade to Pay-As-You-Go. Confirm the offer dates and remaining credit in the
[Azure Sponsorships balance page](https://www.microsoftazuresponsorships.com/balance)
before provisioning. See [Azure for Students](https://azure.microsoft.com/en-us/free/students),
the [Microsoft Free Account VM offer](https://marketplace.microsoft.com/en-us/product/microsoft.freeaccountvirtualmachine?tab=overview),
[Azure IP pricing](https://azure.microsoft.com/en-us/pricing/details/ip-addresses/),
[bandwidth pricing](https://azure.microsoft.com/en-us/pricing/details/bandwidth/), and
[Azure spending limits](https://learn.microsoft.com/en-us/azure/billing/billing-spending-limit).

The current signed-in student subscription allows `Standard_B2ats_v2` in Chile Central
with sufficient regional vCPU quota. Recheck if the subscription changes.

## Provision the Azure VM

Create and review an empty resource group, then run the deployment script. It validates
and displays a what-if by default; `--apply` is required to create resources.

```bash
az login
az account set --subscription '<Azure for Students subscription>'
az group create --name rg-thesis-notebooks --location chilecentral

export SSH_PUBLIC_KEY_FILE="$HOME/.ssh/id_ed25519.pub"
bash infra/azure/notebook-hub/deploy.sh rg-thesis-notebooks chilecentral
# Review the what-if and remaining credit before applying. Only set this after
# confirming the free benefits and credit in Azure Sponsorships:
export AZURE_STUDENT_FREE_LIMITS_CONFIRMED=yes
bash infra/azure/notebook-hub/deploy.sh rg-thesis-notebooks chilecentral --apply
```

The public key is required by the Linux VM resource, but SSH is disabled and port 22 is
not open. Do not add an SSH ingress rule. The output includes an Azure public IP/FQDN and
a Key Vault name. The VM's system-assigned identity can read only the Hub secrets in
that vault.

## Configure GitHub authentication and start the Hub

1. Create a GitHub OAuth App with homepage `https://<publicFqdn>` and callback
   `https://<publicFqdn>/hub/oauth_callback`.
2. In Azure Key Vault, give the trusted administrator the **Key Vault Secrets Officer**
   role for the output vault, then create these secrets in the portal:

   - `hub-domain`: the deployment's `publicFqdn`, without `https://`
   - `github-client-id` and `github-client-secret`: from the OAuth App
   - `allowed-users` and `admin-users`: comma-separated GitHub usernames; each admin
     must also be in the allowed list
   - `crypt-key`: output of `openssl rand -hex 32`

   Keep the OAuth secret and crypt key in Key Vault; do not put them in the repository,
   notebook outputs, or chat.
3. From the Azure Portal, open the VM's **Run command** page and run
   `sudo /usr/local/sbin/start-thesis-hub` with **RunShellScript**. This command fetches
   the secrets using the VM's managed identity, creates a mode-600 `.env`, builds the
   images, and starts Docker Compose. The same command is available through
   `az vm run-command invoke`; it needs no inbound SSH port.
4. Wait for Caddy to obtain the HTTPS certificate. Set
   `VITE_JUPYTERHUB_URL=https://<publicFqdn>` in the web build environment to show the
   authenticated-workspace link. Only the public URL belongs in the web build.

Azure Run Command uses the VM agent and Azure control-plane permissions; it can run
scripts when SSH is closed. See [Run commands in a Linux VM](https://learn.microsoft.com/en-us/azure/virtual-machines/linux/run-command).

## Run the archived thesis reproduction

The notebook image includes the immutable `anonymous-v0.8.12` capsule. The v0.8.14
manuscript snapshot records that this release changed the abstracts and added no new
simulation evidence; the capsule’s exact source and artifact manifests remain labeled
v0.8.12. This reproduces the archived synthetic evaluation, not market data or a new
experiment. Run it intentionally from the JupyterLab Terminal:

```bash
python /opt/tesis/reproducibility/anonymous-v0.8.12/reproduce.py \
  --output "$HOME/work/reproductions/anonymous-v0.8.12-$(date -u +%Y%m%dT%H%M%SZ)"
```

The new output directory is on the persistent user volume. The runner checks all pinned
sources, then compares its deterministic exports against the accepted SHA-256 manifest.
Keep the reproduction report and outputs with the workspace record; do not overwrite the
read-only reference capsule. The public JupyterLite copy runs the analytic and reduced-
model cells in the browser but cannot launch this full Python/R simulation runner.

## Persistence and maintenance

Hub account/database state, Caddy certificates, Docker images, and user notebook volumes
are on the attached managed disk. VM replacement can preserve the data disk;
deleting the resource group deletes the disk too. Take an encrypted disk snapshot or
export user work before upgrades, teardown, or format changes. The reference notebooks
are rebuilt into the image from the repository; they do not overwrite user workspaces.

Update by pulling reviewed repository changes and rebuilding with Docker Compose. Limit
the GitHub allowlist to trusted accounts and remove users whose access should end. Review
Azure costs and disk backups regularly. No Azure resources are created by this repository
change.
