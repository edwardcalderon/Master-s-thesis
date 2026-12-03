# App

App es el tablero Expo independiente de la tesis. En producción, PocketBase sirve la exportación web en el mismo origen y Caddy termina HTTPS. PocketBase proporciona SQLite, OTP por correo y un explorador de datos compartido para las aplicaciones de tesis.

[English version](README.md).

## Ejecución local

Desde la raíz del repositorio:

```bash
pnpm run dev:all
```

Esto inicia el sitio de la tesis en `http://localhost:5173`, el panel Expo en `http://localhost:8081`, PocketBase en `http://localhost:8090` y Mailpit en `http://localhost:8025`. Expo sirve el panel web mediante Metro en el puerto `8081`. Pulsa Ctrl+C para detener todos los servicios en primer plano. El enlace del panel en el sitio abre la vista local `#simulator`.

Para ejecutar solo App y el backend por separado:

```bash
cp apps/app/.env.example apps/app/.env
sh infra/dev-up.sh
pnpm app:dev
```

Abre `http://localhost:8081` para ver el tablero y `http://localhost:8025` para la bandeja de Mailpit. Durante el desarrollo, Mailpit recibe los correos OTP. El explorador administrativo de PocketBase está en `http://localhost:8090/_/` y usa credenciales exclusivamente locales: `admin@example.test` / `local-only-change-me-123`.

Las colecciones se inicializan mediante migraciones versionadas. La colección de autenticación `users` guarda el correo y los campos propios de PocketBase. El OTP tiene ocho dígitos y vence a los cinco minutos. La colección compartida `app_records` queda disponible para registros propiedad de usuarios de futuras aplicaciones; empieza vacía. Los superusuarios pueden explorar colecciones y registros desde el panel integrado de PocketBase.

`sh infra/dev-up.sh` inicia PocketBase y la bandeja de desarrollo Mailpit. Para restablecer esa base local, ejecuta `docker compose -f infra/docker-compose.yml -f infra/docker-compose.dev.yml --profile maildev down -v`. Esto elimina los datos locales de desarrollo.

## Servicio de datos compartido

Todas las aplicaciones de tesis pueden usar el mismo origen PocketBase y la colección `users` para identidades OTP. `app_records` es un formato común con los campos `app`, `record_type`, `record_key`, `payload` y una relación con su propietario. Las reglas de la API limitan cada usuario a sus propias filas; los superusuarios pueden inspeccionar todas las filas desde `/_/`. Añade las colecciones futuras como migraciones versionadas en `infra/pocketbase/pb_migrations`.

La simulación de App se ejecuta en el dispositivo del usuario verificado. El tablero muestra el tiempo medido y los ticks del modelo como indicadores de carga; no son una factura de nube ni una estimación de cómputo en servidor. Las observaciones de mercado y los resultados sintéticos se mantienen separados.

## Despliegue de App en una VM de Azure

La [guía de App en una VM](../../infra/azure/app-vm.es.md) configura una VM Ubuntu, IP pública estática, grupo de seguridad de red, Key Vault e identidad administrada. Docker Compose ejecuta PocketBase y Caddy en la VM. El tamaño predeterminado es `Standard_B2s` con disco SSD estándar de 64 GB; antes de aprovisionar, revisa el crédito restante, la cuota regional y la disponibilidad de SKU en la suscripción estudiantil. El App Service F1 existente aloja una API experimental opcional e independiente; esta VM aloja la aplicación Expo y los datos persistentes de PocketBase.

GitHub Actions se autentica con Azure OIDC; el repositorio no guarda un secreto de cliente de Azure. Configura estas **variables** del repositorio antes de ejecutar `Provision thesis app VM`:

| Variable | Valor |
| --- | --- |
| `AZURE_CLIENT_ID` | ID de cliente de la aplicación de Entra usada para OIDC |
| `AZURE_TENANT_ID` | ID del tenant de Microsoft Entra |
| `AZURE_SUBSCRIPTION_ID` | ID de la suscripción estudiantil |
| `AZURE_LOCATION` | Región permitida de Azure, por ejemplo `brazilsouth` |
| `AZURE_RESOURCE_GROUP` | Nombre del nuevo grupo de recursos |
| `AZURE_VM_NAME` | Nombre de la nueva VM |
| `AZURE_VM_SIZE` | Opcional; el valor predeterminado es `Standard_B2s` |
| `AZURE_SSH_PUBLIC_KEY` | Clave SSH pública; la clave privada permanece con su propietario |
| `AZURE_ADMIN_SOURCE_CIDR` | CIDR IPv4 público para SSH y el explorador, por ejemplo `203.0.113.42/32` |
| `APP_DOMAIN` | Host DNS de la aplicación, sin `https://` |
| `APP_ACME_EMAIL` | Correo para avisos del certificado Caddy |

Crea una credencial federada de GitHub Actions para el sujeto `repo:edwardcalderon/Master-s-thesis:ref:refs/heads/main` y la audiencia `api://AzureADTokenExchange`. La identidad OIDC necesita rol Contributor en la suscripción estudiantil para crear el grupo de recursos y la VM. La plantilla usa una política de acceso de Key Vault para la identidad de la VM, así que no requiere permisos para crear asignaciones de roles.

Después de aprovisionar:

1. En Azure, agrega tu cuenta a las políticas de acceso del Key Vault con permisos `get`, `list` y `set` para secretos.
2. Define `KEY_VAULT_NAME` con el nombre devuelto por el flujo, ejecuta `infra/azure/set-keyvault-secrets.sh` e ingresa la configuración SMTP existente. El script genera una clave de cifrado PocketBase de 32 caracteres y no imprime los secretos ingresados.
3. Crea un registro `A` para `APP_DOMAIN` con la IP pública devuelta. Espera a que DNS resuelva antes del primer despliegue para que Caddy obtenga el certificado HTTPS.
4. Ejecuta `Deploy thesis app to Azure VM` en GitHub Actions, o publica en `main` tras el primer despliegue. La VM obtiene ese commit, compila la imagen y reinicia la pila Compose.

Configura permisos y agrega los secretos en Azure; no pegues credenciales en chat, código ni YAML de workflows. Los nombres obligatorios en Key Vault son `pb-admin-email`, `pb-admin-password`, `pb-encryption-key`, `smtp-host`, `smtp-port` y `smtp-from`. Los secretos SMTP opcionales son `smtp-username`, `smtp-password`, `smtp-auth-method` y `smtp-tls`.

El explorador PocketBase está disponible en `https://APP_DOMAIN/_/` solo desde `AZURE_ADMIN_SOURCE_CIDR` y además requiere credenciales de superusuario. La aplicación y la API son públicas por HTTPS. El puerto 8090 no se expone en la VM. PocketBase guarda SQLite y siete copias diarias en el disco del sistema operativo; copia las copias de seguridad fuera de la VM antes de depender de ellas como única copia.

## Datos de mercado y alcance de las métricas

La aplicación consulta Binance ETH/USDT y el pool Uniswap v2 WETH/USDC en Ethereum (`0xb4e16d0168e52d35cacd2c6185b44281ec28c9dc`) mediante GeckoTerminal cada 30 segundos. La brecha de precios aparece solo cuando ambas fuentes están activas y sus tiempos de recepción en el cliente difieren como máximo diez segundos. El volumen DEX de 24 horas dividido por el TVL actual es un proxy agregado diario; no mide el impacto de un swap individual.

Para desarrollo nativo en iOS/Android, configura `EXPO_PUBLIC_POCKETBASE_URL` con la dirección LAN del equipo anfitrión (por ejemplo, `http://192.168.1.20:8090`); en un teléfono, `127.0.0.1` apunta al propio teléfono. Las compilaciones nativas de producción deben usar el dominio HTTPS desplegado.

La capacidad premium usa una estimación de reservas de producto constante y una comisión de pool de 30 puntos básicos. La corrección mostrada `2 ln(1+c)` es un límite analítico sin comisión; omite gas, latencia de bloque y ejecución. El escenario sintético acotado no es validación empírica, pronóstico, señal de trading ni umbral operativo de riesgo.
