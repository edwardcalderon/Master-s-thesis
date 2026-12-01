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
| Solo el manuscrito bilingüe | `pnpm release:patch -- --manuscript --summary "Resumen del manuscrito"` |
| Solo la interfaz editorial | `pnpm release:patch -- --ui --ui-summary "Resumen de interfaz"` |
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

1. Termina el cambio del manuscrito en inglés y su traducción al español, cuando
   corresponda. Mantén intactas las macros de versión durante la redacción. Completa las
   entradas de changelog en inglés y español antes de aumentar la versión de interfaz.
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

## Estado de la aplicación de reglas

El espacio de trabajo actual contiene tres puntos de control:

- El hook precommit de Husky comprueba los cambios preparados en superficies versionadas
  en cada commit y ejecuta la verificación completa cuando se prepara
  `release-state.json`. Los cambios de fuentes del manuscrito exigen la
  revisión bilingüe y un archivo inmutable de fuentes/PDF; las modificaciones en cualquier
  instantánea versionada, incluidos los PDF archivados, se clasifican como cambios del
  manuscrito. Los cambios del paquete fuente CEX/DEX canónico forman parte de ese alcance.
  Los cambios de interfaz exigen la versión del espacio de trabajo y un checkpoint nuevo.
  Cada superficie se puede liberar por separado.
- En los pull requests, el flujo `Verify thesis and editorial UI releases` comprueba la
  diferencia neta entre los árboles base y final y valida `release-state.json`. Cuando se publica una etiqueta,
  verifica que coincida con el alcance y la versión preparados y rechaza commits que aún
  no sean alcanzables desde la rama predeterminada.
- El hook prepush ejecuta la verificación de liberación y las comprobaciones de PDF y
  maquetación bilingües al enviar una etiqueta de liberación.

Los hooks locales se pueden omitir. El control de alcances, los alcances de liberación
independientes y la comprobación de que la etiqueta apunte a un commit ya integrado en la
rama predeterminada se proponen en el PR #21, que sigue abierto. `main` no tendrá estos
cambios hasta que se fusione el PR; su nuevo flujo debe pasar antes de la fusión. El comando
usa `--summary` con `--manuscript` y solo incrementa la versión del espacio de
trabajo/interfaz editorial cuando se selecciona `--ui`.

El PR #21 conserva una línea base existente (`0.1.12`, manuscrito `v0.8.12`, checkpoint de
interfaz `v22`) en `release-patch-state.json`. El control solo acepta esta inicialización
una vez y si la línea base coincide con las versiones de ambas ediciones del manuscrito y
con el índice de interfaz; no crea una liberación ni una etiqueta. Una vez que la línea
base llegue a `main`, todo cambio en los identificadores de versión del manuscrito o de la
interfaz exigirá el manifiesto y el archivo correspondiente preparados con
`pnpm release:patch`. La copia de trabajo del autor que se describe a continuación es
distinta de la rama del PR. En esta última existe el índice y el snapshot v22, pero
`apps/web/src/App.tsx` todavía conserva la marca interna `v21`; `pnpm ui:checkpoint:check`
detecta esta discrepancia. Además, las fuentes activas del manuscrito no coinciden con el
archivo inmutable v0.8.12, por lo que falla `pnpm thesis:archive:check`. La inicialización
de línea base registra las versiones existentes, pero no certifica que esos artefactos
estén listos para una nueva liberación. La copia de trabajo del autor descrita más abajo
tiene un estado separado: indica el checkpoint `v21` y tampoco está lista para liberarse.

La integración conectada de GitHub tiene permiso de escritura, pero no de administración.
Al intentar leer la protección de la rama `main`, la API respondió 403; por ello, no se
pudieron confirmar ni cambiar los controles de estado obligatorios. Los hooks locales y
el flujo de pull request pueden detectar una liberación que omita este proceso, pero no
se ha confirmado que una regla bloquee la fusión. Después de fusionar el flujo con control
de alcances, una persona administradora del repositorio debe verificar la protección de
`main` y exigir `Verify thesis and editorial UI releases / release-verification` antes de
fusionar. Hasta entonces, la aplicación de reglas a nivel del repositorio sigue incompleta.

## Estado de la tesis y la liberación en la copia de trabajo — verificado el 2026-12-01

La pregunta, la evidencia, el aporte, las limitaciones y el trabajo académico pendiente
se registran en el [estado de la tesis](../../thesis/README.es.md). Al 2026-12-01, la
copia de trabajo identifica el espacio de trabajo/interfaz editorial como `v0.1.12`, el
manuscrito como `v0.8.12` y el checkpoint de historial de diseño como `v21`. Son etiquetas
de las fuentes, no prueba de publicación: la etiqueta local `v0.1.12` apunta a un commit
anterior y GitHub no tiene etiquetas de versión `v0.1.12` ni `manuscript-v0.8.12`. El
árbol de trabajo tiene cambios sin preparar en ambas superficies y no está listo para
liberarse. Las fuentes activas del manuscrito no coinciden con el archivo histórico
v0.8.12; la interfaz activa no coincide con el checkpoint v21; también hay que sincronizar
los resúmenes de versión. Los próximos valores del [estado de la tesis](../../thesis/README.es.md)
son proyecciones; solo serán versiones de liberación después de preparar los artefactos
con el flujo por alcance y aprobar CI.

`pnpm --filter @tesis/web typecheck` ya pasa tras añadir las etiquetas estocásticas en
ambos idiomas y declarar el texto del control de repetición. Esto solo confirma los tipos;
la nueva reproducción aún requiere revisión en navegador antes de liberarla.

`pnpm language:check` sí pasa en esta copia: se verifican la política bilingüe, las 55
claves de cita compartidas, la sincronización del manuscrito con el sitio y las preguntas
de investigación aprobadas. La comprobación de citas valida la presencia de claves y su
paridad entre idiomas; no determina si cada fuente respalda sustantivamente la afirmación
que la cita. El árbol confirmado de la rama coincide actualmente con `origin/main`, así
que la comparación base no encuentra archivos; el hook precommit revisa los cambios
locales cuando se preparan para el commit.

---

[English](../release-process.md)
