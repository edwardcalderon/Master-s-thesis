# Laboratorio de Tesis de Maestría

Un espacio de investigación abierto y reproducible para una tesis de maestría. El inglés es el idioma principal del proyecto, el sitio y la documentación. La aplicación web, la documentación, los cuadernos, el changelog y el historial de versiones tienen ediciones en inglés y español. Cada versión de la tesis debe incluir una traducción obligatoria al español del manuscrito en PDF.

La experiencia pública toma como referencia algunos elementos útiles de [GeoAuPredict](https://github.com/edwardcalderon/GeoAuPredict): una presentación clara de la investigación, un explorador de cuadernos, una superficie de documentación y una publicación orientada a artefactos mediante GitHub Pages. La rama principal también incluye App, un tablero Expo independiente para telemetría CEX/DEX y escenarios acotados de la tesis. Su código está integrado; el despliegue en Azure y las comprobaciones operativas en vivo siguen pendientes en el [issue maestro #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).

La línea base publicada es la interfaz/espacio de trabajo v0.1.14, el manuscrito v0.8.13 y el checkpoint de interfaz v24. El PR #26 está fusionado; pasaron la verificación de la etiqueta exclusiva de interfaz y el despliegue de Pages. El siguiente parche exclusivo de interfaz, v0.1.15 / checkpoint v25, está en el [PR borrador #27](https://github.com/edwardcalderon/Master-s-thesis/pull/27); su CI de liberación pasó, pero siguen pendientes las comprobaciones en navegador y del sitio desplegado. Aún no tiene etiqueta ni se ha publicado; la revisión del manuscrito y sus PDF archivados siguen en v0.8.13. Consulta el [estado de la tesis](thesis/README.es.md) y el [proceso de liberación](docs/es/release-process.md).

## 📋 Últimos cambios (v0.1.15)

### Resumen

- Mejorar la navegación local al panel y aplazar las vistas interactivas y las secciones inferiores para reducir la carga inicial, conservando las rutas bilingües de investigación y evidencia.

### Seguridad

- Exigir una confirmación explícita de permiso escrito tanto en la CLI de Kraken como en la función de descarga directa; no se recopilaron datos CEX.

Consulta el [historial completo](./CHANGELOG.es.md) y las [versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases). [English version](./README.md).

## Estructura del monorepo

```text
.
├── apps/web/             # Página pública en Vite + React y visor de artefactos
├── apps/app/             # Tablero CEX/DEX independiente en Expo (integrado en main)
├── packages/content/     # Metadatos tipados de tesis, cuadernos y documentación
├── packages/ui/          # Tokens visuales compartidos para futuras aplicaciones
├── docs/                 # Notas públicas de investigación y reproducibilidad
│   └── es/                # Versiones en español de la documentación pública
├── notebooks/            # Cuadernos Jupyter y versiones en español en notebooks/es/
├── thesis/               # Espacio de trabajo del manuscrito; Pages publica solo ambos PDF
│   └── es/                # Edición obligatoria en español
├── data/                 # Límites entre datos brutos y procesados; los datos grandes no van en Git
├── .github/workflows/    # Compilación y publicación en GitHub Pages
├── VERSION               # SemVer del espacio de trabajo/interfaz; revisión del manuscrito aparte
├── VERSION_HISTORY.json  # Registro de versiones en inglés
└── VERSION_HISTORY.es.json # Registro de versiones en español
```

## Desarrollo local

```bash
pnpm install
pnpm run dev:all
```

Esto inicia el sitio de la tesis en `http://localhost:5173`, el panel Expo servido por Metro en `http://localhost:8081`, PocketBase en `http://localhost:8090` y Mailpit en `http://localhost:8025`. Pulsa Ctrl+C para detener juntos los servicios en primer plano. Usa `pnpm run dev:web` para ejecutar solo el sitio. La acción **Abrir el panel de simulación** de la sección de evidencia permanece en el origen actual mediante `#simulator`, también durante el desarrollo local. App tiene una guía independiente de desarrollo y despliegue en [apps/app/README.md](https://github.com/edwardcalderon/Master-s-thesis/blob/main/apps/app/README.md); su despliegue en Azure aún no se ha realizado. Las comprobaciones de producción son:

```bash
pnpm version:check
pnpm language:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:build
```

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
- Ejecuta `pnpm language:check` para comprobar la estructura de las traducciones de la aplicación, los pares de documentos y cuadernos, el historial de versiones, la paridad de las revisiones del manuscrito y la validez y paridad de las claves de cita entre ambas ediciones. CI ejecuta esta comprobación y compila ambos PDF.

Consulta la [política de idiomas](docs/es/language-policy.md) para conocer las reglas de fuentes y publicación.

## Seguimiento de versiones

[`@edcalderon/versioning`](https://www.npmjs.com/package/@edcalderon/versioning) gestiona los incrementos SemVer del espacio de trabajo. El comando de liberación por
alcances escribe entradas de changelog paralelas en inglés y español al seleccionar la
interfaz editorial. El sincronizador del repositorio proyecta la versión en `VERSION`, ambos historiales, los dos archivos de idioma de la aplicación, las dos macros LaTeX de versión y los bloques de versión de ambos README. `pnpm readme:update` copia las entradas completas en inglés y español del changelog a los resúmenes correspondientes del README. Una macro distinta identifica la revisión del manuscrito y mantiene vinculadas las dos ediciones.

<!-- versioning:release:start -->
**Versión del espacio de trabajo e interfaz editorial:** `v0.1.15`
**Versiones publicadas:** [Versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases) · la etiqueta se publica después de verificar el flujo de liberación
<!-- versioning:release:end -->

El encabezado y el pie de página del sitio muestran la versión del espacio de trabajo y de la interfaz editorial. El pie enlaza con la lista de versiones para no presentar una versión de trabajo sin publicar como una etiqueta existente de GitHub. La configuración está en [`versioning.config.json`](versioning.config.json).

```bash
pnpm version:validate  # valida @edcalderon/versioning y los artefactos de la tesis
pnpm thesis:citations:check  # valida claves bibliográficas y paridad bilingüe
pnpm readme:update     # sincroniza los resúmenes de ambos README con sus changelogs
pnpm secrets:check     # analiza los cambios preparados con la extensión de secretos
pnpm release:preparation:check # valida el alcance de los cambios preparados de versión
pnpm release:state:check # valida el manifiesto requerido para cambios de versión
pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resume esta revisión bilingüe del manuscrito"
pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resume esta revisión de la interfaz editorial"   # opcional
pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resumen del manuscrito" --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"
pnpm release:verify
```

Usa `pnpm release:patch` para preparar cada versión del manuscrito o de la interfaz editorial; no incrementes versiones ni crees etiquetas manualmente. Esta regla aplica a las liberaciones de versiones, no a los commits ordinarios que no liberan una superficie versionada. Selecciona el alcance según los archivos que se van a liberar:

| Superficie modificada | Orden requerida | Versión que incrementa |
| --- | --- | --- |
| Solo el manuscrito bilingüe | `pnpm release:patch -- --manuscript --summary "..." --summary-es "..."` | Solo la revisión del manuscrito |
| Solo la interfaz editorial | `pnpm release:patch -- --ui --ui-summary "..." --ui-summary-es "..."` | Solo la versión del espacio de trabajo/interfaz y su checkpoint |
| Manuscrito e interfaz editorial | Incluye ambos pares de resúmenes localizados con sus alcances | Ambas secuencias |

Para cada liberación, selecciona exactamente el alcance o los alcances modificados: el
parche de interfaz es opcional solo si no se libera la interfaz, y el parche del
manuscrito es opcional solo si no se libera el manuscrito. Si cambian ambas superficies,
prepara los dos alcances en una sola orden. Toda superficie modificada que se vaya a
liberar debe incluirse. No edites manualmente las macros de versión, las versiones de
paquetes, los checkpoints ni las etiquetas.

La guarda de liberación por alcances se integró en `main` mediante el PR #21. Una persona administradora aún debe verificar la protección de rama y exigir su comprobación; la cuenta conectada de GitHub no pudo consultar esa configuración. El trabajo restante está reunido en la lista canónica [#23](https://github.com/edwardcalderon/Master-s-thesis/issues/23); el issue #14 sigue abierto como registro de aceptación.

Consulta el [proceso de liberación](docs/es/release-process.md) para ver la detección de
alcances, los archivos bilingües requeridos, la aplicación de reglas local y en CI, las
etiquetas y el estado actual de preparación. El [estado de la tesis](thesis/README.es.md)
registra la evidencia de investigación, sus límites y el trabajo pendiente.

## GitHub Pages

Los cambios enviados a `main` ejecutan [`.github/workflows/pages.yml`](.github/workflows/pages.yml). El flujo compila la aplicación web, copia la documentación pública y los cuadernos al artefacto estático y publica el resultado en GitHub Pages.

---

[English](README.md)
