# Laboratorio de Tesis de Maestría

**Micromundo de simulación multi-agente para el análisis de dinámicas emergentes de liquidez, arbitraje y riesgo en mercados cripto híbridos CEX/DEX.** Un espacio de investigación abierto y reproducible: el manuscrito bilingüe de la tesis, el simulador y la evidencia que lo respaldan, un sitio público de investigación, cuadernos y las herramientas de liberación que mantienen todo sincronizado.

El inglés es el idioma principal del proyecto, el sitio y la documentación; cada revisión del manuscrito incluye una edición obligatoria en español. [Read this overview in English](README.md) · [Sitio público](https://edwardcalderon.github.io/Master-s-thesis/) · [Estado y evidencia de la tesis](thesis/README.es.md)

## La tesis en breve

**Alcance.** La tesis diseña, implementa y analiza un micromundo de simulación multi-agente de un mercado cripto híbrido CEX/DEX simplificado. El CEX aporta un precio de referencia exógeno; el DEX es un creador automático de mercado de producto constante con dos activos; agentes con reglas simples de decisión operan, hacen arbitraje y proveen liquidez. El marco aprobado (título, pregunta, objetivo general y seis objetivos específicos de la propuesta presentada el 22 de julio de 2026) está documentado en [docs/es/approved-research-framework.md](docs/es/approved-research-framework.md) y no puede modificarse con una edición del repositorio. Los experimentos ejecutados analizan el *error de seguimiento*, la diferencia logarítmica entre el precio de la piscina y la referencia, después de un choque negativo de la referencia.

**Todo es simulado.** La evidencia proviene de un modelo sintético sin comisiones basado en agentes, no de datos de mercado. El experimento principal reúne 13.500 trayectorias pareadas de 20 ticks (300 semillas pareadas en cinco condiciones del modelo, tres profundidades de piscina y tres choques negativos). Un diseño separado, con semillas nuevas, añade 576 celdas y 172.800 trayectorias de confirmación. Son trayectorias simuladas pareadas, no observaciones independientes de mercado.

**Pregunta de investigación** (la redacción aprobada está bloqueada en ambas ediciones; rige el texto en español):

> ¿Qué patrones emergentes de liquidez, arbitraje, volatilidad y riesgo pueden generarse en un micromundo computacional de mercado cripto híbrido CEX/DEX cuando agentes heterogéneos interactúan mediante reglas simples de decisión?

El objetivo general y OE1–OE6 están en el [marco de investigación aprobado](docs/es/approved-research-framework.md). Las proposiciones analíticas y los análisis de retiro y de mapas reducidos que siguen son resultados de apoyo dentro de ese marco.

**Hallazgos hasta ahora, con sus límites.**

| Hallazgo | Dónde se sostiene |
| --- | --- |
| En una piscina aislada y sin comisiones, un arbitraje con entrada limitada a una fracción *c* de las reservas corrige como máximo 2 log(1 + *c*) de error logarítmico por tick. El error integrado medio fuera de la banda es 2,363 ln·tick sin arbitraje y 0,100 ln·tick con arbitraje de capacidad alta. | Cota analítica y experimento principal. |
| Con capacidad fija como fracción de las reservas iniciales y sin venta de pánico, 0 de 900 trayectorias volvió a salir después del retorno sostenido. Con capacidad ligada a las reservas posteriores al retiro, entre el 99,2% y el 100% de las trayectorias recuperadas con seguimiento salió más tarde. | Comprobaciones focalizadas del orden de eventos especificado; el conteo cero no es un intervalo de confianza estocástico. |
| La capacidad 0,03 frente a 0,005 reduce el exceso integrado en 0,450 ln·tick (intervalo pareado por semilla del 95% [−0,475; −0,424]); su efecto en salidas posteriores varía 11,5 puntos porcentuales según la regla de retiro. | Factorial amplio; la cobertura de recuperación con seguimiento es inferior al 95% en 206 celdas, por lo que las tasas condicionales se informan con sus denominadores. |
| El mapa de dos estados supera a la persistencia en algunas condiciones, pero no al AR(1) escalar. La pequeña mejora del mapa sensible a la banda depende de la trayectoria futura realizada del CEX. | Corridas reservadas del simulador; no es un pronóstico en tiempo real. |
| Ni la razón de presión configurada ni una razón de desplazamiento realizado por evento mejoraron el log loss reservado. | Dos comprobaciones con semillas nuevas (38.646 trayectorias elegibles en la corregida); la puntuación de Brier favoreció las variables originales. |

**Lo que la tesis no afirma.** No establece comportamiento de mercado, predictibilidad en tiempo real ni la decisión de retiro de ningún proveedor de liquidez. No se ha ejecutado una evaluación sincronizada de mercado CEX/DEX; los derechos de datos CEX y la ventana de evaluación siguen sin resolverse, y ese trabajo (DATA-001) está pausado.

### Mapa del manuscrito

| Capítulo | Contenido |
| --- | --- |
| Resumen y notación | Resumen bilingüe, palabras clave y el resumen de símbolos y notación. |
| 1 Introducción y formulación del problema | Contexto, la pregunta aprobada, el objetivo general y OE1–OE6, alcance y exclusiones. |
| 2 Sistemas complejos, micromundos y economía computacional basada en agentes | Emergencia, micromundos como método, mercados artificiales, hechos estilizados, cómo describir y juzgar un modelo basado en agentes. |
| 3 Estado del arte | Mercados cripto artificiales, AMM, arbitraje y provisión de liquidez, ventas forzadas y los mecanismos mínimos de un mercado híbrido. |
| 4 Especificación ODD | El micromundo descrito con el protocolo ODD, incluidas las dos proposiciones analíticas. |
| 5 Diseño experimental, verificación y validación | Escenarios E0–E3, factores y semillas, métricas, análisis Monte Carlo y de sensibilidad, validación de patrones. |
| 6 Resultados | Resultados de los experimentos con denominadores, intervalos y cobertura. |
| 7 Discusión | Interpretación frente a los objetivos y límites. |
| 8 Conclusiones, limitaciones y trabajo futuro | Conclusiones, lo que los experimentos ejecutados no cubren y líneas de trabajo futuro. |
| Anexos | Contrato de ejecución, comprobaciones de verificación, protocolo de literatura y detalles de sensibilidad. |

El estado detallado por capítulo está en [thesis/README.es.md](thesis/README.es.md); cada revisión se archiva en [thesis/versions/](thesis/versions/) con sus fuentes y PDF bilingües ([archivo de PDF](thesis/versions/PDF_ARCHIVE.md)).

## Reproducir la evidencia

- **Simulador y protocolos:** [experiments/cex_dex_mvp/](experiments/cex_dex_mvp/README.md) contiene el modelo CEX/DEX determinista, los protocolos congelados y un proyecto de verificación Lean del AMM. `pnpm experiment:mvp:check` y `pnpm experiment:mvp:test` comprueban sus invariantes.
- **Paquete de reproducción anónimo:** [thesis/reproducibility/anonymous-v0.8.12/](thesis/reproducibility/anonymous-v0.8.12/README.md) repite la evaluación sintética aceptada a partir de código y protocolos fijados, con Python 3.10+ y R 4+, sin red ni datos de mercado (`python3 reproduce.py --output <directorio-vacío>`). Las repeticiones en archivos limpios reproducen los 50 artefactos deterministas fijados.
- **Laboratorio en el navegador:** el sitio público reproduce los hallazgos y un microcosmos en vivo en el navegador; `pnpm playground:parity:check` compara el modelo del navegador con el simulador en Python.
- **Cuadernos:** [notebooks/](notebooks/README.es.md) recorre el proyecto, la evidencia y el laboratorio de tesis (compañeros en español en `notebooks/es/`).

## Mapa del repositorio

```text
.
├── thesis/               # EL MANUSCRITO
│   ├── chapters/ · es/   #   fuentes en inglés · edición obligatoria en español
│   ├── versions/         #   instantáneas inmutables por revisión, PDF y archivo de PDF
│   ├── reproducibility/  #   paquete de reproducción anónimo
│   ├── editorial-reviews/#   registros fechados de revisión editorial
│   ├── CHANGELOG.md      #   historial de revisiones del manuscrito (español: CHANGELOG.es.md)
│   └── question-control.json · research-control.json  # preguntas y objetivos bloqueados
├── experiments/          # EVIDENCIA: cex_dex_mvp (simulador, protocolos), empirical_data (pausado), prototipos históricos
├── notebooks/ · data/    # cuadernos narrativos · límite de datos brutos/procesados (los datos grandes no van en Git)
├── apps/web/             # SITIO PÚBLICO: sitio de investigación en Vite + React y visor de artefactos
├── apps/app/             # App: tablero Expo independiente CEX/DEX (código integrado; despliegue en Azure pendiente)
├── packages/             # content (metadatos tipados de la tesis) y ui (tokens compartidos)
├── infra/                # VM de Azure y hub de cuadernos para estudiantes, microcosmos, JupyterLite, PocketBase
├── docs/ · .agents/      # notas públicas de investigación (+ docs/es) · registro de tareas y notas de flujo
├── scripts/              # HERRAMIENTAS DE LIBERACIÓN Y COMPROBACIÓN: release-*, check-*, version.mjs
├── CHANGELOG.es.md       # changelog del espacio de trabajo e interfaz editorial (inglés: CHANGELOG.md)
└── VERSION · VERSION_HISTORY*.json · release-state.json  # versiones y registro de liberación
```

La carpeta `experiments/cex_dex_preliminary/` y el borrador `thesis/preprint/` documentan un análisis anterior, centrado en el mecanismo, del 29 de octubre de 2026. Son contexto histórico, no el manuscrito vigente ni su evidencia.

## Estado del proyecto

- **Versiones.** La versión del espacio de trabajo e interfaz editorial y la revisión del manuscrito son secuencias independientes. El bloque de versión de abajo se genera desde el repositorio, y la sección del manuscrito refleja la entrada más reciente de [thesis/CHANGELOG.es.md](thesis/CHANGELOG.es.md). Una revisión cuenta como publicada solo cuando su etiqueta (`vX.Y.Z` para la interfaz, `manuscript-vX.Y.Z` para el manuscrito) existe en [GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases); una versión preparada en un pull request abierto es un candidato, no una versión publicada.
- **Trabajo pendiente.** El [issue #44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) es el seguimiento único y consolidado de todo el trabajo pendiente; reemplaza a #14, #23, #39 y #42, que están cerrados y se conservan como registro. Quedan pendientes: el despliegue de App en Azure y sus comprobaciones operativas, el despliegue del hub de cuadernos para estudiantes en Azure, la revisión completa de accesibilidad con tecnologías de apoyo y de rendimiento móvil, y la revisión del asesor sobre los objetivos de pronóstico y los supuestos de agente representativo/ODD de THESIS-006. No hay protocolo de pronóstico de THESIS-006 congelado y el trabajo de datos de mercado DATA-001 está pausado.
- **Gobernanza.** A 2026-12-17 la API de GitHub informa `main` sin protección y sin conjuntos de reglas. Una persona administradora debe exigir la comprobación de verificación de liberación antes de usarla como barrera de fusión. Los PR de liberación se revisan desde una rama temporal; `main` nunca se etiqueta antes de la fusión.

<!-- versioning:release:start -->
**Versión del espacio de trabajo e interfaz editorial:** `v0.1.25`
**Versiones publicadas:** [Versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases) · la etiqueta se publica después de verificar el flujo de liberación
<!-- versioning:release:end -->

<!-- versioning:manuscript:start -->
## 📄 Cambios del manuscrito (v0.8.20)

### Resumen

- Reescribe el manuscrito en torno a la propuesta aprobada: el título, la pregunta de investigación, el objetivo general y OE1-OE6 aprobados son la redacción rectora, y la especificación ODD, el diseño experimental, los resultados, la discusión y las conclusiones se reorganizan en ocho capítulos; los resultados previos se conservan como análisis de apoyo.

Consulta el [historial completo del manuscrito](./thesis/CHANGELOG.es.md) y el [archivo de PDF bilingües](thesis/versions/PDF_ARCHIVE.md).
<!-- versioning:manuscript:end -->

## 📋 Últimos cambios (v0.1.25)

### Resumen

- Reescribe el manuscrito en torno a la propuesta aprobada: el título, la pregunta de investigación, el objetivo general y OE1-OE6 aprobados son la redacción rectora, y la especificación ODD, el diseño experimental, los resultados, la discusión y las conclusiones se reorganizan en ocho capítulos; los resultados previos se conservan como análisis de apoyo.
- Muestra la pregunta de investigación y el título aprobados, y rotula las dos preguntas de evaluación anteriores como análisis de apoyo en el registro de evidencia y la lista de reproducibilidad.

Consulta el [historial completo](./CHANGELOG.es.md) y las [versiones de GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases). [English version](./README.md).

## Desarrollo local

```bash
pnpm install
pnpm dev
```

La aplicación web se ejecuta en `http://localhost:5173`. App tiene una guía independiente de desarrollo y despliegue en [apps/app/README.es.md](apps/app/README.es.md). Las comprobaciones de producción son:

```bash
pnpm version:check
pnpm language:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:build
```

## PDF de la tesis

El sitio público ofrece únicamente el PDF final en inglés y el PDF obligatorio en español. Puedes compilar ambos manuscritos localmente con:

```bash
cd thesis
make pdf
```

`make pdf` genera `thesis/main.pdf` (inglés) y `thesis/es/main.pdf` (español); una compilación que solo genere inglés está incompleta. Los PDF fuera de `thesis/versions/` se excluyen de Git para mantener canónicas las fuentes de ambos idiomas.

## Política de idiomas

- El inglés (`en`) es el idioma principal del resumen, el sitio, la documentación y la fuente canónica de la tesis; la aplicación inicia en inglés y recuerda el idioma elegido.
- La aplicación, la documentación, los cuadernos, los changelogs y el historial de versiones tienen ediciones en español, y cada revisión del manuscrito debe incluir una traducción al español (`es`).
- Ambos PDF comparten una revisión del manuscrito y se compilan y publican juntos. Ejecuta `pnpm language:check` para comprobar la estructura de las traducciones, los pares de documentos, el historial de versiones, la paridad de revisiones y la paridad de claves de cita; CI la ejecuta y compila ambos PDF.

Consulta la [política de idiomas](docs/es/language-policy.md) para conocer las reglas de fuentes y publicación.

## Seguimiento de versiones

[`@edcalderon/versioning`](https://www.npmjs.com/package/@edcalderon/versioning) gestiona los incrementos SemVer del espacio de trabajo, y `pnpm release:patch` es el único punto de entrada de toda liberación. Registra entradas paralelas en inglés y español: las liberaciones de interfaz en [CHANGELOG.es.md](CHANGELOG.es.md) y las revisiones del manuscrito en [thesis/CHANGELOG.es.md](thesis/CHANGELOG.es.md). El sincronizador del repositorio proyecta después las versiones en `VERSION`, ambos historiales, los dos archivos de idioma de la aplicación, las dos macros LaTeX de versión, y el bloque de versión y la sección del manuscrito de ambos README. `pnpm version:check` falla si un README no coincide con alguno de los changelogs.

El encabezado y el pie del sitio muestran la versión del espacio de trabajo y de la interfaz editorial; el pie enlaza con la lista de versiones para no presentar una versión de trabajo sin publicar como una liberación existente. La configuración está en [`versioning.config.json`](versioning.config.json).

```bash
pnpm version:validate  # valida @edcalderon/versioning y los artefactos de la tesis
pnpm readme:update     # sincroniza los resúmenes de los README con ambos changelogs
pnpm secrets:check     # analiza los cambios preparados con la extensión de secretos
pnpm release:preparation:check # valida el alcance de los cambios preparados de versión
pnpm release:state:check # valida el manifiesto requerido para cambios de versión
pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resumen del manuscrito"
pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"
pnpm release:patch -- --manuscript --summary "..." --summary-es "..." --ui --ui-summary "..." --ui-summary-es "..."
pnpm release:verify    # todas las comprobaciones locales de liberación, con los PDF bilingües
```

| Superficie modificada | Orden requerida | Versión que incrementa |
| --- | --- | --- |
| Solo el manuscrito bilingüe | `pnpm release:patch -- --manuscript --summary "..." --summary-es "..."` | Solo la revisión del manuscrito |
| Solo la interfaz editorial | `pnpm release:patch -- --ui --ui-summary "..." --ui-summary-es "..."` | Solo la versión del espacio de trabajo/interfaz y su checkpoint |
| Manuscrito e interfaz editorial | Ambos pares de resúmenes localizados con sus alcances | Ambas secuencias |

Selecciona exactamente el alcance o los alcances modificados y nunca edites a mano las macros de versión, las versiones de paquetes, los checkpoints ni las etiquetas. Consulta el [proceso de liberación](docs/es/release-process.md) para ver la detección de alcances, los requisitos de archivo, la aplicación de reglas local y en CI, los nombres de etiquetas y el registro de preparación.

## GitHub Pages

Los cambios enviados a `main` ejecutan [`.github/workflows/pages.yml`](.github/workflows/pages.yml). El flujo compila la aplicación web, copia al artefacto estático la documentación pública, los cuadernos, ambos PDF de la tesis y los README, y publica el resultado en GitHub Pages.
