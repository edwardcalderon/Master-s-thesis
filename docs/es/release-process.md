# Proceso de liberación del manuscrito y de la interfaz editorial

La revisión del manuscrito, la versión de la interfaz editorial y el checkpoint del
historial de diseño de la interfaz son registros de versión independientes:

| Registro | Fuente de versión | Etiqueta de liberación |
| --- | --- | --- |
| Revisión del manuscrito en inglés y español | `\revisionManuscrito` en ambas ediciones | `manuscript-vA.B.C` |
| Versión del espacio de trabajo y la interfaz editorial | `VERSION` raíz y `package.json` | `vX.Y.Z` |
| Checkpoint del historial de diseño | `apps/web/ui-versions/current.json` | Ninguna; historial interno |

## Un flujo obligatorio, con alcances independientes

Cada nueva versión del manuscrito o de la interfaz editorial debe prepararse con
`pnpm release:patch`; no incrementes versiones ni crees etiquetas manualmente. Esta
regla aplica a las liberaciones de versiones, no a los commits ordinarios que no liberan
una superficie versionada. Los alcances del manuscrito y de la interfaz editorial son
independientes, así que una liberación puede incrementar uno o ambos:

| Cambio que se libera | Orden |
| --- | --- |
| Solo el manuscrito bilingüe | `pnpm release:patch -- --manuscript --summary "English summary" --summary-es "Resumen del manuscrito"` |
| Solo la interfaz editorial | `pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"` |
| Ambas superficies | Añade los dos indicadores y sus resúmenes en una sola orden |

El alcance `--ui` es opcional si solo cambia el manuscrito; a la inversa,
`--manuscript` es opcional si solo cambia la interfaz. Selecciona ambos si ambas
superficies tienen cambios que se van a liberar. Debe seleccionarse al menos un alcance y
toda superficie modificada debe incluirse. El control de preparación rechaza alcances
omitidos, cambios directos de versión sin su archivo/checkpoint correspondiente y un
manifiesto cuyos alcances o etiquetas no coincidan con los archivos modificados. Los
commits ordinarios sin cambios en fuentes versionadas no requieren preparar una versión.
Los campos del sitio derivados del manuscrito (pregunta aprobada, resumen y revisión) se sincronizan desde
LaTeX y, por sí solos, no cuentan como cambios de interfaz editorial. Los cambios en
`packages/content/` sí cuentan como cambios de interfaz.
La versión del espacio de trabajo/interfaz editorial solo avanza con `--ui`; una
liberación solo del manuscrito la conserva. Una liberación solo de interfaz conserva la
revisión del manuscrito.

## Preparar, revisar y publicar

1. Termina el cambio del manuscrito en inglés y su traducción obligatoria al español.
   Mantén intactas las macros de versión durante la redacción. Pasa resúmenes concisos
   en inglés y español para cada alcance seleccionado. La interfaz genera las dos entradas
   del changelog; una liberación solo del manuscrito registra los dos resúmenes en la
   instantánea y conserva SemVer del espacio de trabajo.
2. Ejecuta `pnpm release:patch` con el alcance o los alcances exactos. El alcance de
   manuscrito sincroniza el texto del sitio, incrementa la revisión en ambas ediciones,
   compila los dos PDF, archiva las fuentes de la tesis y el árbol fuente canónico de
   `experiments/cex_dex_mvp`, y actualiza el índice de archivos. Excluye resultados
   generados, cachés de compilación Lean y bytecode de Python. El alcance de interfaz
   incrementa SemVer del espacio de trabajo/interfaz y guarda un checkpoint de fuentes.
   El flujo genera `release-state.json`; no crea commits ni etiquetas.
3. Revisa el diff completo y ejecuta `pnpm release:verify`. Los archivos del manuscrito y
   los checkpoints de interfaz son inmutables; cada versión usa un directorio nuevo.
4. Crea el commit y envía los cambios revisados. Espera a que pase el control de
   liberación del pull request y fusiona el pull request. Publica únicamente la etiqueta o
   etiquetas preparadas en el commit fusionado; el hook prepush y el flujo de etiquetas
   comprueban que ya sea alcanzable desde la rama predeterminada. Actualiza esa referencia
   antes de crear la etiqueta: `manuscript-vA.B.C` para el manuscrito,
   `vX.Y.Z` para la interfaz editorial o ambas si se seleccionaron ambos alcances.

No edites manualmente macros de versión, versiones de paquetes, punteros de checkpoints ni
etiquetas. Ejecuta `pnpm release:verify` para todas las comprobaciones locales de
liberación. `pnpm release:preparation:check` revisa los cambios preparados localmente; en
pull requests, el mismo control compara la diferencia neta entre los árboles base y final.
`pnpm release:state:check` valida el registro de preparación, `pnpm
release:artifacts:check` valida los archivos del manuscrito y los checkpoints de interfaz
cuando existe un manifiesto preparado, y la verificación de etiquetas exige ese registro y
el alcance correspondiente.

Añadir un PDF faltante a una instantánea ya versionada completa el archivo histórico; no
crea una revisión nueva del manuscrito. El control de alcances permite nuevos PDF
históricos y el índice, mientras que el verificador comprueba las fuentes activas, la
inmutabilidad, los hashes indexados y al menos tres parejas bilingües válidas.

La preparación crea artefactos solo para el alcance o los alcances seleccionados y luego
ejecuta verificaciones de todo el repositorio. Estas ejecutan `pnpm language:check`, que incluye la comprobación
de coherencia bibliográfica. Rechaza claves BibTeX duplicadas, citas ausentes de la
bibliografía compartida y diferencias entre los conjuntos de claves citadas en inglés y
español. También comprueba la sincronización del texto del manuscrito con el sitio y la
redacción aprobada de las preguntas de investigación. Estas comprobaciones estructurales
no determinan si una fuente respalda la oración que la cita; eso requiere revisión
académica.

## Aplicación de reglas y estado actual del proyecto — verificado el 2026-12-01

El PR #21 instaló las comprobaciones de alcance para precommit, CI y etiquetas. GitHub
`main` apunta ahora a `a14fede732bf242c8abf87ab1e8096a3e7e01a85`, que integra el PR #24
y conserva el trabajo previo de la App y del flujo de liberación. Main lleva la interfaz
editorial/espacio de trabajo v0.1.13, el manuscrito v0.8.13 y el checkpoint de interfaz v23.

La API de GitHub informa que `main` no está protegida. Una persona administradora debe
activar la protección de rama o un conjunto de reglas y exigir
“Verify thesis and editorial UI releases / release-verification” antes de depender del
flujo como condición de fusión.

El PR #24 se fusionó después de pasar las 17 comprobaciones de liberación. GitHub Actions
reconstruyó los manuscritos en inglés y español, aprobó la comprobación de diseño bilingüe
y pasó las comprobaciones de compilación y despliegue de main. Ambos PDF archivados en
`thesis/versions/v0.8.13/main.pdf` y `thesis/versions/v0.8.13/es/main.pdf` identifican
la revisión v0.8.13 en sus metadatos y portadas.

Las etiquetas `v0.1.13` y `manuscript-v0.8.13` se publicaron en el commit de integración
`a14fede732bf242c8abf87ab1e8096a3e7e01a85`. Ambos flujos de verificación activados por
las etiquetas finalizaron correctamente (ejecuciones `46753295179` y `46753295741`).

El seguimiento está reunido en el único issue abierto
[maestro #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23). El issue #14
sigue abierto porque aún faltan los derechos y la validación con datos de mercado, el
alcance de pronóstico/estabilidad y la revisión del asesor, además de la comprobación
completa de accesibilidad/rendimiento desplegados y de infraestructura. El issue #15 se
cerró después de aprobar su auditoría de aceptación del manuscrito v0.8.13 y su
reproducibilidad. Los issues #16, #18 y #22 se cerraron como trackers duplicados; su
trabajo pendiente continúa en el #23. Los PR #20, #21 y #24 están fusionados.

---

[English](../release-process.md)
