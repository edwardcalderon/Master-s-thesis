# Laboratorio de Tesis de Maestría

Un espacio de investigación abierto y reproducible para una tesis de maestría. El inglés es el idioma principal del proyecto, el sitio y la documentación. La aplicación web, la documentación, los cuadernos, el changelog y el historial de versiones tienen ediciones en inglés y español. Cada versión de la tesis debe incluir una traducción obligatoria al español del manuscrito en PDF.

La experiencia pública toma como referencia algunos elementos útiles de [GeoAuPredict](https://github.com/edwardcalderon/GeoAuPredict): una presentación clara de la investigación, un explorador de cuadernos, una superficie de documentación y una publicación orientada a artefactos mediante GitHub Pages. El código específico para predicción de oro y los servicios pesados se dejan fuera hasta que la tesis los necesite.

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

## PDF de la tesis

El sitio público ofrece únicamente el PDF final en inglés y el PDF obligatorio en español. El equipo puede compilar ambos manuscritos localmente con:

```bash
cd thesis
make pdf
```

`make pdf` genera ambos archivos: `thesis/main.pdf` (inglés) y `thesis/es/main.pdf` (español). El flujo de Pages publica los dos junto con sus fuentes; una compilación que solo genere inglés está incompleta. Los resultados de compilación se excluyen de Git; en cambio, se conservan intencionalmente las parejas PDF de las cinco instantáneas más recientes, con número de páginas y suma SHA-256, en `thesis/versions/`.

## Política de idiomas

- El inglés (`en`) es el idioma principal del resumen del proyecto, el sitio, la documentación y la fuente canónica de la tesis.
- La aplicación web, la documentación, los cuadernos, el changelog y el historial de versiones cuentan con ediciones en español; la aplicación inicia en inglés y recuerda el idioma elegido.
- La tesis se redacta primero en inglés y cada revisión debe incluir una traducción al español (`es`).
- Los PDF en inglés y español comparten la misma revisión del manuscrito y se compilan y publican juntos. El sitio permite elegir inglés o español.
- Ejecuta `pnpm language:check` para comprobar la estructura de las traducciones de la aplicación, los pares de documentos y cuadernos, el historial de versiones y la paridad de las revisiones del manuscrito. CI ejecuta esta comprobación y compila ambos PDF.

Consulta la [política de idiomas](docs/es/language-policy.md) para conocer las reglas de fuentes y publicación.

## Seguimiento de versiones

El repositorio mantiene separados tres identificadores: la versión SemVer del espacio de trabajo/proyecto en `VERSION`, la revisión bilingüe en `\revisionManuscrito` y la instantánea de código de la interfaz editorial (`v1`, `v2`, …) en `apps/web/ui-versions/`. La instantánea de interfaz es un registro de diseño; no es una etiqueta de publicación ni una versión semántica. El sitio obtiene las versiones del proyecto y del manuscrito de sus fuentes sincronizadas.

<!-- versioning:release:start -->
**Versión del proyecto:** `v0.1.12` · registrada en `VERSION`
**Historial:** [Changelog del proyecto](CHANGELOG.es.md) · las etiquetas se publican después de revisar y fusionar el parche
<!-- versioning:release:end -->

Cada parche debe seleccionar al menos un alcance. La versión del proyecto avanza en todo parche del repositorio; la revisión del manuscrito y la instantánea de interfaz editorial avanzan solo cuando se eligen sus alcances. Completa las entradas bilingües del changelog para la siguiente versión antes de ejecutar el comando.

```bash
pnpm version:validate
pnpm release:patch -- --manuscript --manuscript-summary "Resumen breve de la revisión bilingüe"
pnpm release:patch -- --ui --ui-summary "Resumen breve de la interfaz"
pnpm release:patch -- --manuscript --ui --manuscript-summary "..." --ui-summary "..."
pnpm release:patch -- --dry-run --manuscript --manuscript-summary "..."
```

`--manuscript` incrementa la revisión compartida de inglés y español, sincroniza la pregunta y el resumen del sitio, conserva el código del simulador y las entradas de evidencia activas, crea una instantánea versionada de las fuentes, compila los dos PDF y actualiza su índice. `--ui` conserva `apps/web/src` en la siguiente instantánea numerada. Se puede elegir cualquiera de los alcances por separado. La verificación pre-commit y de pull request comprueba las citas y la paridad bibliográfica, sincroniza las fuentes activas con las revisiones archivadas del manuscrito y de la interfaz, valida hashes/número de páginas de los PDF y los paquetes de evidencia, y exige un manifiesto `release-patch-state.json` vigente. Este control hace fallar las subidas manuales de versión que no sigan el comando de parche.

El estado actual de la investigación y los límites de la evidencia se resumen en [`thesis/README.es.md`](thesis/README.es.md). Las comprobaciones de citas validan la coherencia estructural de las fuentes; no juzgan si una obra citada sustenta sustantivamente una afirmación.

El comando no crea el commit ni publica la etiqueta. Revisa los changelogs, la instantánea creada, la copia de interfaz (si se eligió) y las verificaciones; crea el commit y la etiqueta de la versión del proyecto después de revisar y fusionar.

## GitHub Pages



Los cambios enviados a `main` ejecutan [`.github/workflows/pages.yml`](.github/workflows/pages.yml). El flujo compila la aplicación web, copia la documentación pública y los cuadernos al artefacto estático y publica el resultado en GitHub Pages.

---

[English](README.md)
