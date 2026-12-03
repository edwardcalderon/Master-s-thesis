# App

[Versión en español](README.es.md).

App is the independent Expo dashboard for the thesis. In production the Expo web export is served by PocketBase from the same origin, with Caddy terminating HTTPS. PocketBase is the shared SQLite, email OTP, and database explorer for the thesis applications.

## Run locally

From the repository root:

```bash
pnpm run dev:all
```

This starts the thesis site at `http://localhost:5173`, the Expo dashboard at `http://localhost:8081`, PocketBase at `http://localhost:8090`, and Mailpit at `http://localhost:8025`. Expo serves the web dashboard through Metro on port `8081`. Press Ctrl+C to stop all foreground services. The thesis-site dashboard link opens its local `#simulator` view.

To run only the App and backend separately:

```bash
cp apps/app/.env.example apps/app/.env
sh infra/dev-up.sh
pnpm app:dev
```

Open `http://localhost:8081` for the dashboard and `http://localhost:8025` for the Mailpit inbox. OTP email is delivered to Mailpit during local development; no fixed demo code or Supabase project is used. The PocketBase admin explorer is at `http://localhost:8090/_/` with local-only credentials `admin@example.test` / `local-only-change-me-123`.

The backend collections are initialized by checked-in PocketBase migrations. The `users` auth collection stores only email and PocketBase auth fields. Email OTP is eight digits and expires after five minutes. The shared `app_records` collection is ready for user-owned records from future thesis apps; it starts empty. Superusers can browse collections and records in PocketBase's built-in dashboard.

`sh infra/dev-up.sh` starts a local PocketBase container and a Mailpit development inbox. To reset that local database and stop the inbox, run `docker compose -f infra/docker-compose.yml -f infra/docker-compose.dev.yml --profile maildev down -v`. This deletes local development data.

## Shared data service

All thesis apps can point to the same PocketBase origin and use the `users` collection for OTP identities. `app_records` is a common record envelope with `app`, `record_type`, `record_key`, `payload`, and an owner relation. Its API rules limit users to their own rows; superusers can inspect all rows through `/_/`. New application collections should be added as versioned files under `infra/pocketbase/pb_migrations`.

The App scenario simulation runs on the verified user's device. The dashboard reports its measured runtime and model ticks as workload indicators, not as a cloud bill or a server-side compute estimate. Market observations and synthetic scenario results remain distinct.

## Single-VM Azure deployment

The dedicated [App VM guide](../../infra/azure/app-vm.md) provisions one Ubuntu VM, a static public IP, a network security group, a Key Vault, and a managed identity. Docker Compose runs PocketBase and Caddy on that VM. The default size is `Standard_B2s` with a 64 GB Standard SSD; check the student subscription's remaining credit, regional quota, and VM SKU availability before provisioning. The repository's existing Azure F1 App Service hosts a separate optional experiment API; this VM stack is for the Expo app and persistent PocketBase data.

GitHub Actions uses Azure OIDC; no Azure client secret is stored in the repository. Configure these repository **variables** before running `Provision thesis app VM`:

| Variable | Value |
| --- | --- |
| `AZURE_CLIENT_ID` | OIDC service principal / app registration client ID |
| `AZURE_TENANT_ID` | Microsoft Entra tenant ID |
| `AZURE_SUBSCRIPTION_ID` | Student subscription ID |
| `AZURE_LOCATION` | Allowed Azure region, such as `eastus` |
| `AZURE_RESOURCE_GROUP` | New resource group name |
| `AZURE_VM_NAME` | New VM name |
| `AZURE_VM_SIZE` | Optional; defaults to `Standard_B2s` |
| `AZURE_SSH_PUBLIC_KEY` | Public SSH key for the VM; private key stays with its owner |
| `AZURE_ADMIN_SOURCE_CIDR` | Your public IPv4 CIDR for SSH and the PocketBase explorer, such as `203.0.113.42/32` |
| `APP_DOMAIN` | DNS hostname for this app, without `https://` |
| `APP_ACME_EMAIL` | Email for Caddy certificate notices |

Create a GitHub Actions federated credential for subject `repo:edwardcalderon/Master-s-thesis:ref:refs/heads/main` and audience `api://AzureADTokenExchange`. The OIDC identity needs Contributor on the student subscription to create the resource group and VM. The template uses a Key Vault access policy for the VM identity, so it does not require role-assignment permissions.

After provisioning:

1. Add your Azure account to the new Key Vault access policies with secret `get`, `list`, and `set` permissions.
2. Set `KEY_VAULT_NAME` to the name returned by the workflow, run `infra/azure/set-keyvault-secrets.sh`, and enter your existing SMTP settings. It generates and stores a 32-character PocketBase encryption key and does not print entered secrets.
3. Point an `A` record for `APP_DOMAIN` to the static public IP returned by the workflow. Allow DNS to resolve before the first deployment so Caddy can issue its HTTPS certificate.
4. Run `Deploy thesis app to Azure VM` in GitHub Actions, or push to `main` after the first deployment. The VM pulls that commit, builds the app image, and restarts the Compose stack.

Set up Azure access policy permissions and add secrets through Azure; do not paste credentials into chat, code, or workflow YAML. Required Key Vault secrets are `pb-admin-email`, `pb-admin-password`, `pb-encryption-key`, `smtp-host`, `smtp-port`, and `smtp-from`. Optional SMTP secrets are `smtp-username`, `smtp-password`, `smtp-auth-method`, and `smtp-tls`.

The PocketBase explorer is available at `https://APP_DOMAIN/_/` only from `AZURE_ADMIN_SOURCE_CIDR`, and PocketBase's superuser login is still required. The app/API is public over HTTPS. Port 8090 is not exposed on the VM. The single VM stores PocketBase's SQLite file and seven daily backups on its OS disk; copy backups off the VM before using the data as the only copy.

## Market data and metric scope

The app polls Binance ETH/USDT and the Uniswap v2 WETH/USDC pool at `0xb4e16d0168e52d35cacd2c6185b44281ec28c9dc` through GeckoTerminal every 30 seconds. The price gap is shown only when both feeds are live and their client ingestion times differ by at most ten seconds. DEX 24-hour volume divided by current TVL is a daily aggregate proxy, not a measured individual swap.

For native iOS/Android development, set `EXPO_PUBLIC_POCKETBASE_URL` to the host machine's LAN address (for example `http://192.168.1.20:8090`); `127.0.0.1` on a phone points to the phone itself. Production native builds must set it to the deployed HTTPS domain.

Premium capacity uses a constant-product reserve estimate and a 30 bps pool fee. The displayed `2 ln(1+c)` correction is a fee-free analytical bound; gas, block latency, and execution are omitted. The bounded synthetic scenario is not empirical validation, a forecast, a trading signal, or an operational risk threshold.
