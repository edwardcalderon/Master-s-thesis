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

## Aplicación de reglas y estado actual del proyecto — verificado el 2026-12-02

El PR #21 instaló las comprobaciones de alcance para precommit, CI y etiquetas. El PR #26
integró el simulador bilingüe y publicó la etiqueta solo de interfaz `v0.1.14`; su
despliegue en Pages y la verificación activada por etiqueta finalizaron correctamente
(ejecuciones `46764677818` y `46767268514`). Después, `main` recibió actualizaciones documentales del estado de tareas y del alcance
de estabilidad de THESIS-006. Los identificadores publicados son interfaz editorial/espacio
de trabajo v0.1.14, checkpoint v24 y manuscrito v0.8.14 (`manuscript-v0.8.14`). La
liberación solo del manuscrito pasó la verificación de etiqueta y las comprobaciones de los
PDF bilingües; la publicación en Pages también finalizó correctamente. La versión y el
checkpoint de interfaz no cambiaron.

La última comprobación registrada de la API de ramas de GitHub (2026-12-01) informa que
`main` no está protegida. Una persona administradora debe activar la protección de rama
o un conjunto de reglas y exigir “Verify thesis and editorial UI releases /
release-verification” antes de depender del flujo como condición de fusión.

El manuscrito v0.8.14 y sus PDF bilingües son la versión publicada vigente. La revisión
v0.8.14 aclara que las comprobaciones de persistencia con capacidad fija y vinculada a
reservas son distintas, sin añadir evidencia nueva de simulación. El issue #15
está cerrado tras aprobar los criterios del manuscrito, los PDF bilingües, el encuadre de
la contribución y la reproducción limpia. El árbol de trabajo local sincronizado con
`main` ahora contiene una candidata de interfaz v0.1.15 / checkpoint v25; el manuscrito
v0.8.14 permanece igual. Los artefactos se prepararon con `pnpm release:patch` y
`pnpm release:verify` pasa las 18 comprobaciones tras corregir el flujo para incrementar
a la vez los marcadores del sitio de investigación y del tablero. La candidata está
comprometida como `77e61d3` en el checkout local `main` y enviada al PR borrador
[#28](https://github.com/edwardcalderon/Master-s-thesis/pull/28), basado en el `main` de
producción actual `12a7b24`. Aún no está fusionada, etiquetada ni desplegada; producción
permanece en interfaz v0.1.14 / checkpoint v24 / manuscrito v0.8.14. Las dos
verificaciones obligatorias pasaron en la cabeza `5108deb`: CI de la aplicación,
ejecución `46988738997`, y verificación de liberación, ejecución `46988738939`. La
revisión y la fusión del PR siguen pendientes.

El PR #27 sigue abierto, desactualizado y no debe fusionarse ni etiquetarse. Declara la
interfaz v0.1.16 / checkpoint v26 desde una rama llamada
`release/edcalderon/v0.1.15`; su base es `8b7b561` y su cabeza `5adf89c`, mientras que
el `main` actual parte de `12a7b24`. Salta el siguiente patch secuencial de interfaz.
La candidata preparada v0.1.15 requiere revisión y publicación mediante el flujo
obligatorio de PR. Siguen pendientes la revisión completa con tecnología de asistencia,
las comprobaciones tras el despliegue y la medición de rendimiento en un dispositivo
móvil físico.

El issue #14 sigue abierto como registro de aceptación de validación empírica y robustez;
[#23](https://github.com/edwardcalderon/Master-s-thesis/issues/23) es la lista canónica
de continuación. Los issues #16, #18 y #22 están cerrados como trackers duplicados; sus
tareas pendientes se conservan en el #23. Una comprobación de Azure de solo lectura del
2026-12-02 encontró activo el App Service Linux F1 opcional con HTTPS obligatorio, pero
ninguna máquina virtual Compute en la suscripción. Esto no satisface el despliegue de la
VM de la App ni sus comprobaciones operativas. DATA-001 sigue pausada por instrucción de
la persona responsable; no se recopilaron ni analizaron datos de mercado.

En THESIS-006, la decisión del autor de evaluar ambos objetivos por separado no equivale a
una aprobación de la dirección. La revisión de los objetivos y de los supuestos ODD/agentes
representativos sigue pendiente; el protocolo está en borrador y no se han seleccionado
semillas ni iniciado nuevas ejecuciones.

---

[English](../release-process.md)
