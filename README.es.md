# Laboratorio de Tesis de Maestría

Un espacio de investigación abierto y reproducible para una tesis de maestría. El inglés es el idioma principal del proyecto, el sitio y la documentación. La aplicación web, la documentación, los cuadernos, el changelog y el historial de versiones tienen ediciones en inglés y español. Cada versión de la tesis debe incluir una traducción obligatoria al español del manuscrito en PDF.

La experiencia pública toma como referencia algunos elementos útiles de [GeoAuPredict](https://github.com/edwardcalderon/GeoAuPredict): una presentación clara de la investigación, un explorador de cuadernos, una superficie de documentación y una publicación orientada a artefactos mediante GitHub Pages. El repositorio también incluye **App**, un tablero Expo independiente de telemetría CEX/DEX y escenarios de estrés de la tesis. El código específico para predicción de oro sigue fuera del alcance.

## 📋 Últimos cambios (v0.1.12)

### Añadido

- Se añadió un paquete de reproducción fijado y ejecutable solo con las fuentes, además de las versiones archivadas del manuscrito hasta v0.8.12, con sumas de verificación y procedencia de los análisis sintéticos publicados.
- Se incorporaron al sitio la versión vigente del manuscrito, los resúmenes bilingües y enlaces a los datos principales y manifiestos de ejecución del repositorio.

### Cambiado

- Se actualizó el manuscrito bilingüe a v0.8.12 con la codificación corregida del desplazamiento cero y el análisis regenerado del flujo realizado. La versión del proyecto se mantiene separada en v0.1.12.
- Se mejoró la interfaz adaptable de investigación: explicación paso a paso del modelo, reproducción del ejemplo interactivo, diagramas reutilizables del sistema en 3D y un panel de datos más selectivo.

### Corregido

- Se sustituyeron las descargas redundantes de archivos intermedios por enlaces directos a los principales datos versionados y manifiestos que ya están en el repositorio.
- Se aclaró la diferencia entre resultados sintéticos reproducibles y el trabajo pendiente sobre validación empírica, objetivo predictivo y alcance del modelo; SIM-001 y THESIS-006 siguen en curso.

Consulta el [historial completo](./CHANGELOG.es.md) y las [versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases). [English version](./README.md).

## Estructura del monorepo

```text
.
├── apps/web/             # Página pública en Vite + React y visor de artefactos
├── apps/app/             # Aplicación Expo y exportación web independiente de telemetría AMM
├── packages/content/     # Metadatos tipados de tesis, cuadernos y documentación
├── packages/ui/          # Tokens visuales compartidos para futuras aplicaciones
├── docs/                 # Notas públicas de investigación y reproducibilidad
│   └── es/                # Versiones en español de la documentación pública
├── notebooks/            # Cuadernos Jupyter y versiones en español en notebooks/es/
├── thesis/               # Espacio de trabajo del manuscrito; Pages publica solo ambos PDF
│   └── es/                # Edición obligatoria en español
├── data/                 # Límites entre datos brutos y procesados; los datos grandes no van en Git
├── .github/workflows/    # Compilación y publicación en GitHub Pages
├── VERSION               # Versión pública única
├── VERSION_HISTORY.json  # Registro de versiones en inglés
└── VERSION_HISTORY.es.json # Registro de versiones en español
```

## Desarrollo local

```bash
pnpm install
pnpm dev
```

La aplicación web se ejecuta en `http://localhost:5173`. Las comprobaciones de producción son:

```bash
pnpm version:check
pnpm language:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:build
```

## MVP de App

App es un proyecto Expo independiente con un tablero web adaptable y destinos nativos para iOS/Android. PocketBase sirve la exportación web, guarda las cuentas con OTP por correo y ofrece un explorador administrativo compartido para las aplicaciones de tesis. Ejecuta `sh infra/dev-up.sh` y `pnpm app:dev` para el desarrollo local. La [guía de App](apps/app/README.es.md) documenta el despliegue, SMTP, fuentes de mercado y límites de las métricas.

## PDF de la tesis

El sitio público ofrece únicamente el PDF final en inglés y el PDF obligatorio en español. El equipo puede compilar ambos manuscritos localmente con:

```bash
cd thesis
make pdf
```

`make pdf` genera ambos archivos: `thesis/main.pdf` (inglés) y `thesis/es/main.pdf` (español). El flujo de Pages publica los dos junto con sus fuentes; una compilación que solo genere inglés está incompleta. Los PDF binarios se excluyen de Git de forma predeterminada para mantener canónicas las fuentes de ambos idiomas.

## Política de idiomas

- El inglés (`en`) es el idioma principal del resumen del proyecto, el sitio, la documentación y la fuente canónica de la tesis.
- La aplicación web, la documentación, los cuadernos, el changelog y el historial de versiones cuentan con ediciones en español; la aplicación inicia en inglés y recuerda el idioma elegido.
- La tesis se redacta primero en inglés y cada revisión debe incluir una traducción al español (`es`).
- Los PDF en inglés y español comparten la misma revisión del manuscrito y se compilan y publican juntos. El sitio permite elegir inglés o español.
- Ejecuta `pnpm language:check` para comprobar la estructura de las traducciones de la aplicación, los pares de documentos y cuadernos, el historial de versiones y la paridad de las revisiones del manuscrito. CI ejecuta esta comprobación y compila ambos PDF.

Consulta la [política de idiomas](docs/es/language-policy.md) para conocer las reglas de fuentes y publicación.

## Seguimiento de versiones

[`@edcalderon/versioning`](https://www.npmjs.com/package/@edcalderon/versioning) gestiona los incrementos SemVer del espacio de trabajo y el changelog en inglés. El sincronizador del repositorio proyecta la versión en `VERSION`, ambos historiales, los dos archivos de idioma de la aplicación, las dos macros LaTeX de versión y los bloques de versión de ambos README. `pnpm readme:update` copia las entradas completas en inglés y español del changelog a los resúmenes correspondientes del README. Una macro distinta identifica la revisión del manuscrito y mantiene vinculadas las dos ediciones.

<!-- versioning:release:start -->
**Versión actual:** [`v0.1.12`](https://github.com/edwardcalderon/Master-s-thesis/releases/tag/v0.1.12)
**Registro:** [Versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases) · sincronizado con `@edcalderon/versioning`
<!-- versioning:release:end -->

El pie de página del sitio muestra la misma versión y enlaza directamente con su etiqueta de GitHub. La configuración está en [`versioning.config.json`](versioning.config.json).

```bash
pnpm version:validate  # valida @edcalderon/versioning y los artefactos de la tesis
pnpm readme:update     # sincroniza los resúmenes de ambos README con sus changelogs
pnpm secrets:check     # analiza los cambios preparados con la extensión de secretos
pnpm release:patch     # prepara la siguiente versión patch, sincroniza y valida
```

`pnpm release:patch` no crea un commit ni una etiqueta. Actualiza la versión, sincroniza los metadatos del paquete y la tesis, refresca los resúmenes de ambos README y ejecuta `release:verify`. Antes de usarlo, completa las entradas en inglés y español del changelog para la nueva versión. Revisa los cambios y luego crea el commit y la etiqueta `vX.Y.Z`. Husky revisa los archivos preparados en busca de secretos y valida la integridad de las versiones antes de cada commit.

## GitHub Pages

Los cambios enviados a `main` ejecutan [`.github/workflows/pages.yml`](.github/workflows/pages.yml). El flujo compila la aplicación web, copia la documentación pública y los cuadernos al artefacto estático y publica el resultado en GitHub Pages.

---

[English](README.md)
