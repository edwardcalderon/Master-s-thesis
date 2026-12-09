# Persistent thesis notebook workspace on Azure

This is a deployment scaffold for a **separate, authenticated JupyterHub**. The public
thesis site embeds JupyterLite, which runs Python in each reader's browser. This Hub is
for private, persistent authoring work; it is not embedded in the public page and does
not serve anonymous notebook execution.

## Layout

- Azure Linux VM dedicated to this service; it does not share the PocketBase or F1 API VM.
- A separate managed SSD data disk stores Docker's data root, the JupyterHub database,
  Caddy state, and Docker named volumes used as per-user workspaces.
- JupyterHub runs in Docker. GitHub OAuth is restricted to explicit usernames in
  `JUPYTERHUB_ALLOWED_USERS`; at least one allowed user is an admin.
- DockerSpawner gives each user a separate container and persistent named work volume.
  Containers have a 2 GiB memory limit and one-CPU limit.
- Caddy terminates HTTPS. The NSG exposes ports 80/443 and SSH only from the configured
  administrator CIDR. Hub port 8000 and the Docker API are not exposed publicly.
- Reference notebooks and the hash-pinned anonymous reproduction capsule are baked
  read-only into the single-user image under `/opt/tesis`; personal edits and run
  outputs belong under `~/work` on the managed data disk.
- The single-user image includes Python 3.12, `ipywidgets`, and base R so the archived
  reproduction runner can check its source manifest and regenerate its deterministic
  artifacts without installing packages at run time.

The JupyterHub container must access the Docker socket to create per-user containers.
That gives the Hub process host-level Docker control, so this scaffold is for a
dedicated, allowlisted service with trusted users, not a public multi-tenant service.

## Before deployment

1. Choose a resource group and Azure region. Check the VM and managed disk SKUs against
   current subscription quota, student-credit balance, and the Azure pricing calculator.
   The default `Standard_B2s_v2` (2 vCPUs, 8 GiB) is sized for one light active user;
   concurrent users or heavier notebooks need a larger SKU. A running VM, disk, and
   public IP can incur charges. The current subscription’s deployment policy and SKU
   access were validated in Chile Central; recheck both if the subscription changes.
2. Create an SSH key pair and find the administrator's public IPv4 CIDR. The private key
   stays on the administrator's machine.
3. Decide the exact allowed and admin GitHub usernames. Keep the OAuth secret off this
   repository.

## Provision the Azure VM

First log in and select the intended subscription, then create/review an empty resource
group. The deployment script performs validation and `what-if` by default; it creates
the VM only when passed `--apply`.

```bash
az login
az account set --subscription '<subscription-id-or-name>'
az group create --name rg-thesis-notebooks --location chilecentral

export ADMIN_SOURCE_CIDR='<your-public-ip>/32'
export SSH_PUBLIC_KEY_FILE="$HOME/.ssh/id_ed25519.pub"
export VM_SIZE='Standard_B2s_v2'
bash infra/azure/notebook-hub/deploy.sh rg-thesis-notebooks chilecentral
# Review the exact what-if output and pricing, then explicitly create resources:
bash infra/azure/notebook-hub/deploy.sh rg-thesis-notebooks chilecentral --apply
```

The deployment returns a static IP and an Azure-managed `publicFqdn`. Allow cloud-init
to finish. Create a GitHub OAuth App with homepage `https://<publicFqdn>` and callback
`https://<publicFqdn>/hub/oauth_callback`, then connect by SSH and clone the repository:

```bash
ssh azureuser@<static-ip>
sudo git clone https://github.com/edwardcalderon/Master-s-thesis.git /srv/thesis
cd /srv/thesis/infra/azure/notebook-hub
sudo cp .env.example .env
sudo chmod 600 .env
sudoedit .env
```

Set the domain, OAuth credentials, GitHub allowlist/admin, and a random 32-byte hex
`JUPYTERHUB_CRYPT_KEY` in `.env`. Generate the key on the VM with:

```bash
openssl rand -hex 32
```

Set `JUPYTERHUB_DOMAIN` to the returned `publicFqdn` for the first deployment; Caddy
uses it to obtain and renew HTTPS. A custom domain is optional. If you add one, point an
A record at the static public IP and update `JUPYTERHUB_DOMAIN` and the OAuth callback
before starting the service.

Start the services:

```bash
sudo docker compose up --build -d
sudo docker compose logs -f caddy hub
```

Wait for Caddy to obtain the HTTPS certificate, then set
`VITE_JUPYTERHUB_URL=https://<hostname>` in the web build environment to expose the
authenticated-workspace link on the notebook page. Do not add OAuth secrets to the web
build; only the public URL belongs there.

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

Hub account/database state, Caddy certificates, Docker images, and user notebook
volumes are on the attached managed disk. VM replacement can preserve the data disk;
deleting the resource group deletes the disk too. Take an encrypted disk snapshot or
export user work before upgrades, teardown, or format changes. The reference notebooks
are rebuilt into the image from the repository; they do not overwrite user workspaces.

Update by pulling reviewed repository changes and rebuilding with Docker Compose. Limit
the GitHub allowlist to trusted accounts and remove users whose access should end. Review
Azure costs and disk backups regularly. No Azure resources are created by this repository
change.
