# Despliegue de App en una VM de Azure

Esta guía agrega un despliegue Azure de una sola VM para la aplicación Expo independiente App. Crea un grupo de recursos dedicado con una VM Ubuntu 24.04, su red virtual/NIC/NSG, una IP pública estática y un Key Vault. La identidad asignada por el sistema a la VM puede leer los secretos PocketBase y SMTP de ese vault. Docker Compose construye y ejecuta la exportación web Expo dentro de PocketBase; Caddy ofrece HTTPS automático. El App Service F1 existente continúa como API experimental opcional e independiente.

[English version](app-vm.md).

El tamaño predeterminado es `Standard_B2s` (2 vCPU, 4 GB RAM) con un SSD estándar de 64 GB. Puede seleccionarse un SKU menor mediante `AZURE_VM_SIZE` si está disponible y es adecuado para la suscripción estudiantil. Esta pila no crea una base de datos separada, balanceador de carga, NAT Gateway, otro App Service ni un host frontend independiente.

## Inspección y validación

La IaC existente en `infra/azure/bicep` despliega el API experimental opcional en F1, no la base PocketBase ni App. El despliegue de esta VM es independiente. Sus fuentes de verdad son:

- `main.bicep`: crea un grupo de recursos desde el ámbito de suscripción.
- `vm.bicep`: crea la VM, IP estática, NSG, VNet, Key Vault y política de lectura del vault para la VM.
- `cloud-init.yaml`: instala Docker/Compose y prepara el directorio de despliegue.
- `deploy-vm.sh`: carga secretos con la identidad administrada de la VM, compila la imagen e inicia los servicios públicos.
- `.github/workflows/ci.yml`: valida Bicep y compila la imagen de App en cada push y pull request.
- `.github/workflows/provision-azure.yml`: aprovisiona solo cuando se ejecuta manualmente.
- `.github/workflows/deploy-azure.yml`: actualiza la VM en `main` o mediante ejecución manual.

El aprovisionamiento es manual porque crea recursos facturables. GitHub Actions se autentica mediante Entra OIDC y no usa un secreto de cliente. La identidad OIDC necesita permiso para crear recursos en el ámbito de suscripción (Contributor es suficiente; no se requieren permisos de asignación de roles porque el acceso de la identidad de la VM a Key Vault usa una política del vault).

## Aprovisionar mediante GitHub Actions

Configura las variables del repositorio documentadas en [la guía de App](../../apps/app/README.es.md#despliegue-de-app-en-una-vm-de-azure) y crea esta credencial federada en el registro de aplicaciones de Entra:

- Sujeto: `repo:edwardcalderon/Master-s-thesis:ref:refs/heads/main`
- Audiencia: `api://AzureADTokenExchange`
- Emisor: `https://token.actions.githubusercontent.com`

Ejecuta **Actions → Provision thesis app VM → Run workflow**. La salida incluye el grupo de recursos, VM, IP pública y nombre de Key Vault. La plantilla de ámbito de suscripción reutiliza esos nombres en despliegues posteriores y actualiza esta infraestructura.

Después:

1. En Azure Portal, agrega tu cuenta de Entra a la política de acceso del Key Vault con permisos de secretos `get`, `list` y `set`.
2. Define `KEY_VAULT_NAME` con el nombre devuelto y ejecuta `infra/azure/set-keyvault-secrets.sh` desde un equipo con Azure CLI y OpenSSL. Inicia sesión primero con `az login`. El script pide credenciales sin mostrarlas, usa archivos temporales con permisos 0600 y guarda el contenido en Key Vault. Genera localmente la clave de cifrado PocketBase y la envía directamente al vault.
3. Crea un registro DNS `A` para `APP_DOMAIN` con la IP pública devuelta. Limita `AZURE_ADMIN_SOURCE_CIDR` al CIDR `/32` IPv4 público actual del administrador.
4. Cuando DNS resuelva, ejecuta **Actions → Deploy thesis app to Azure VM**. La VM obtiene los secretos mediante su identidad administrada y despliega el commit actual.

Si GitHub OIDC no está listo, puedes aplicar la misma plantilla con Azure CLI:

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

## Red y secretos

El NSG permite HTTP/HTTPS entrante y restringe SSH a `AZURE_ADMIN_SOURCE_CIDR`. PocketBase escucha solo en la red privada de Compose. Caddy limita el panel administrativo PocketBase y las rutas de API de superusuario al mismo CIDR; también se necesitan las credenciales de superusuario. La aplicación y los endpoints OTP son públicos por HTTPS.

La identidad de la VM puede leer secretos, pero no escribirlos. Los nombres obligatorios son `pb-admin-email`, `pb-admin-password`, `pb-encryption-key`, `smtp-host`, `smtp-port` y `smtp-from`. La clave de cifrado debe tener exactamente 32 caracteres para que PocketBase pueda cifrar los ajustes SMTP persistidos. Los secretos SMTP opcionales son `smtp-username`, `smtp-password`, `smtp-auth-method` y `smtp-tls`. SMTP se desactiva si falta la clave o su longitud es inválida.

El propietario de la cuenta debe proporcionar suscripción, región y cuota de VM, SKU, dominio, entrega SMTP y credencial OIDC de GitHub. Aprovisiona mediante GitHub solo después de configurar OIDC y las variables del repositorio, o usa una sesión local autenticada de Azure CLI.
