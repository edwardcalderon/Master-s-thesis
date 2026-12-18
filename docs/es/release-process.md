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

## Los README siguen ambas versiones

Los dos README raíz contienen dos secciones generadas: el bloque de versión del espacio de
trabajo/interfaz (`versioning:release`) y la entrada más reciente del manuscrito
(`versioning:manuscript`, titulada «Cambios del manuscrito (vA.B.C)»). `pnpm release:patch`
las regenera, y `pnpm version:check` —parte de `release:verify`— falla si algún README
difiere de su changelog o si la entrada más reciente del changelog del manuscrito no es la
revisión declarada en ambas ediciones de la tesis. Tras editar un changelog a mano, ejecuta
`pnpm readme:update`. La prosa de los README fuera de esas dos secciones se mantiene a mano
y no debe presentar como publicada una revisión solo preparada.

## Preparar, revisar y publicar

1. Termina el cambio del manuscrito en inglés y su traducción obligatoria al español.
   Mantén intactas las macros de versión durante la redacción. Pasa resúmenes concisos
   en inglés y español para cada alcance seleccionado. La interfaz genera las dos entradas
   del changelog raíz (`CHANGELOG.md` / `CHANGELOG.es.md`); el alcance del manuscrito escribe
   entradas paralelas en `thesis/CHANGELOG.md` / `thesis/CHANGELOG.es.md` y registra los
   dos resúmenes en la instantánea y en `release-state.json`. Una liberación solo del
   manuscrito conserva SemVer del espacio de trabajo.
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

## Aplicación de reglas y estado actual del proyecto — verificado el 2026-12-17

El PR #21 instaló las comprobaciones de alcance para precommit, CI y etiquetas. Los
identificadores publicados y verificados en GitHub son el manuscrito v0.8.14
(`manuscript-v0.8.14`) y la interfaz editorial/espacio de trabajo v0.1.22 / checkpoint v33
(`v0.1.22`, PR #33 fusionado en `ca672f4358bab0ac6e6d38d40e062ae5d93807ae`). Pasaron su
verificación activada por etiqueta y la publicación en Pages. Las revisiones v0.8.15 y
v0.8.16 del manuscrito nunca se archivaron ni se etiquetaron.

El manuscrito v0.8.17 es un **candidato preparado, no una versión publicada**: su revisión
editorial de la notación, su instantánea, su par de PDF y `release-state.json` existen en
el árbol de trabajo y en su pull request de liberación, pero no tiene fusión ni etiqueta
hasta que se cree `manuscript-v0.8.17` sobre el commit fusionado. Lee cualquier
afirmación de un README o de un estado sobre él en ese sentido.

El 2026-12-17 la API de GitHub informa `main` sin protección y sin conjuntos de reglas.
Una persona administradora debe habilitar la protección de rama o un conjunto de reglas y
exigir «Verify thesis and editorial UI releases / release-verification» antes de
considerar el flujo una barrera de fusión.

`pnpm release:verify` ejecuta 21 comprobaciones locales, incluidas las pruebas del
changelog del manuscrito y la compilación y el diseño de los PDF bilingües. La
verificación activada por etiqueta, CI de App y la publicación en Pages se ejecutan en CI.

El issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) es el seguimiento único abierto del trabajo pendiente; el #14, #23,
#39 y #42 se cerraron como reemplazados y conservan su historial. El #15 sigue cerrado tras
aprobar la auditoría del manuscrito v0.8.13 y su reproducción limpia. No se debe crear un
tracker duplicado. Una versión solo de interfaz no satisface ni cierra ningún punto del
#44. DATA-001 permanece pausada; no se recopilaron ni analizaron datos de mercado.
THESIS-006 todavía requiere la revisión de la dirección sobre ambos objetivos de
pronóstico y los supuestos de agentes representativos/ODD; el protocolo no está congelado
y no se autoriza ninguna ejecución nueva.

---

[English](../release-process.md)
