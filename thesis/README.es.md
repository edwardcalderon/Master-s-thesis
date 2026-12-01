# Manuscrito de tesis

La edición en inglés es la principal. Cada revisión del manuscrito debe incluir una traducción al español. Ambas ediciones comparten la revisión del manuscrito y se compilan y publican juntas.

- Fuente en inglés: `main.tex` y `chapters/`
- Traducción obligatoria al español: `es/main.tex` y `es/chapters/`
- PDF en inglés: `main.pdf`
- PDF en español: `es/main.pdf`

## Estado de la investigación — verificado el 2026-12-01

### Estado resumido

| Área | Estado actual |
| --- | --- |
| Aporte de la tesis | Comparación acotada dentro de un modelo CEX/DEX sintético declarado. No establece comportamiento de mercado ni decisiones de proveedores. |
| Evidencia | 13.500 trayectorias principales pareadas y 172.800 trayectorias de confirmación con semillas nuevas en 576 celdas. Se documentan la corrección del desplazamiento cero y dos reproducciones desde archivos limpios con 50 artefactos deterministas coincidentes; una tercera auditoría desde archivo limpio también pasó el 2026-12-01. |
| Laboratorio web | Hay reproducciones locales H1/H2 y trayectorias H2 seleccionadas como ilustraciones. No son estimaciones independientes. |
| Validación externa | No se ha ejecutado una evaluación sincronizada de mercado. Siguen sin resolverse los derechos de datos CEX y una ventana de evaluación preinscrita. |
| Revisión pendiente | El modelo 0.3.0 coincide con Python en 72 configuraciones de seguimiento (1.512 estados) y cinco casos de venta a distintas profundidades. Un port separado del modelo 0.4.0 coincide con Python en 144 trayectorias con semilla (3.024 estados), incluidas acciones de roles y conservación. El componente y las etiquetas bilingües del laboratorio estocástico ya pasan la comprobación TypeScript; siguen pendientes la revisión de su reproducción en navegador, la reproducción completa H3, la accesibilidad y el despliegue, y la medición del rendimiento móvil. |
| Preparación de versión | El manuscrito v0.8.12 y el checkpoint de interfaz v21 existen; hay cambios posteriores sin preparar en ambos alcances. No hay un manifiesto de preparación de versión y fallan varias comprobaciones de integridad. |
| Seguimiento | Siguen abiertos los issues #14 y #18 y el PR #21; el issue #15 se cerró tras cumplir sus criterios de revisión y reproducibilidad. |

Este estado separa la evidencia sintética completada del trabajo pendiente de validación externa y calidad del producto. “Reproducible” se refiere aquí a los artefactos y protocolos indicados; no implica validación de mercado.

Las fuentes activas en inglés y español aún declaran v0.8.12, pero este árbol de trabajo contiene cambios pendientes y no archivados en ambas ediciones y en el archivo v0.8.12. El resumen de evidencia siguiente describe esta copia de trabajo corregida, no un paquete v0.8.12 inmutable y listo para liberar; la comprobación del archivo falla actualmente. El modelo es un sistema CEX/DEX sintético y sin comisiones: el CEX aporta un precio de referencia exógeno y el DEX es una piscina de producto constante con dos activos. Los agentes siguen reglas y un orden de actualización fijo; la capacidad de arbitraje es finita por tick y el escenario prescribe un retiro único de liquidez. El aporte es una comparación acotada y específica del modelo sobre cómo la capacidad limitada de arbitraje y un retiro prescrito afectan el error de seguimiento y su persistencia después de un retorno sostenido a la banda de tolerancia. No afirma estudiar por primera vez la interacción CEX/DEX: trabajos previos sobre AMM y modelos basados en agentes ya analizan arbitrajistas, proveedores de liquidez y cambios de liquidez. La comparación actual de literatura nombra el análisis de AMM basado en agentes de Angeris et al. y el modelo de coexistencia entre libro de órdenes y AMM de Aoyagi e Ito para delimitar que esta tesis trata el CEX como referencia exógena y no modela un libro de órdenes ni la elección endógena de mercado. El modelo no estima la decisión de retiro de un proveedor ni demuestra desempeño de mercado.

El experimento principal comprende 13.500 trayectorias pareadas de 20 ticks. La confirmación con semillas nuevas cubre 576 celdas y 172.800 trayectorias; 206 celdas tienen una cobertura de recuperación con seguimiento inferior al 95 %, por lo que las tasas condicionales de salida se informan junto con esa cobertura. Son trayectorias pareadas de simulación, no observaciones independientes de mercado.

La versión v0.8.8 añadió la comprobación reservada de la razón configurada en recuperación; la v0.8.9 añadió el barrido de 432 celdas sobre flujo estocástico y umbrales de retiro; la v0.8.10 añadió una comprobación reservada con desplazamiento DEX realizado por evento dividido por la capacidad correctiva opuesta restante. La revisión v0.8.11 acota la afirmación de novedad mediante una comparación focalizada de mecanismo, datos, unidad de análisis, fricciones, intervención y validación. La revisión v0.8.12 aplica la regla protocolaria de desplazamiento cero y vuelve a estimar el análisis por evento: Δ log loss +0.000585 (intervalo agrupado por semilla del 95 % [-0.000241,+0.001347]); Δ Brier +0.000243 [+0.000072,+0.000417]. No se observa la mejora preespecificada del log loss; la razón sigue siendo un descriptor condicionado al modelo, no un predictor validado. Ambas ediciones usan tick con coherencia y alinean la terminología y los valores reportados.

Todos los resultados siguen condicionados al modelo sintético. La reejecución exploratoria de la pregunta A reutiliza semillas de ingeniería; la comprobación focalizada de 1.800 trayectorias usa las semillas 3000--3299 y ensaya una profundidad, órdenes fijas, una regla de capacidad y tres choques. Su predicción se formuló después de resultados exploratorios y esas semillas también aparecen en la selección del mapa híbrido con otras condiciones. Las 0/900 salidas sin pánico concuerdan con la Proposición 2 en esa configuración; no son una estimación con límite de confianza ni una validación general. El factorial THESIS-006 se completó con semillas nuevas (5100--5399; 172.800 trayectorias). La comprobación de la razón configurada usa 425 celdas/semillas de ajuste y 151 celdas reservadas con 300 semillas nuevas. El barrido v0.8.9 de flujo/retiro usa 432 celdas, 129.600 trayectorias nuevas de confirmación y una repetición byte a byte. La comprobación corregida de la razón por evento conserva 100 semillas de ajuste y 300 de confirmación en la separación de 425/151 celdas; 38.646/45.300 trayectorias de confirmación fueron elegibles. Los 33.683 casos de desplazamiento cero con capacidad positiva, entre las 74.672 trayectorias elegibles de ajuste y confirmación, reciben una razón igual a cero y no se etiquetan como casos de capacidad nula. La repetición independiente reproduce las seis exportaciones numéricas byte por byte. El primer intento v0.8.10-r1 se excluye porque falló su paso final de procedencia; no se usan sus semillas 70400--70799. El paquete anónimo corregido tiene dos ejecuciones integrales documentadas desde archivos fuente limpios; los 50 artefactos deterministas coincidieron con los hashes aceptados y entre sí. Una tercera auditoría desde un `git archive` limpio, el 2026-12-01, también completó y coincidió con los 50 hashes fijados. Siguen abiertas la evaluación H3 con información disponible al predecir, la evaluación y permisos de eventos de mercado sincronizados, y las revisiones pendientes de accesibilidad, procedencia e infraestructura.

El piloto v0.8.1 de tres intercambios DEX públicos ya no se presenta como evidencia de la tesis y su cita de datos se retiró de la bibliografía activa. La fuente BibTeX contiene 87 registros; la bibliografía compilada contiene 56 elementos citados (55 trabajos académicos y un registro del repositorio).

La compilación local de producción se comprobó en Chromium sin interfaz gráfica el 2026-12-01: los archivos válidos de escenarios de seguimiento y profundidad completaron el ciclo de exportación e importación; las salidas importadas se recalcularon; los archivos mal formados, incompatibles, fuera de rango o demasiado grandes se rechazaron sin cambiar las entradas activas; se informaron los errores de cuota y seguridad del almacenamiento local; y las secciones de hallazgos y evidencia congelada permanecieron intactas. Una vista previa comprobó la reproducción H1 sincronizada en el tick 3, en inglés y español, además del selector de profundidad H2 y sus cuatro trayectorias almacenadas: pares emparejados de liquidez estática/retiro en profundidades 0,5 y 1,0. A profundidad 1, ambas trayectorias seleccionadas vuelven en el tick 3, tienen el mismo error máximo y no salen de la banda en los cinco ticks siguientes; al avanzar al tick 1, el pie del evento se actualiza en ambos idiomas. En una pantalla de 390×844 en español no hay desbordamiento horizontal. Estas trayectorias H2 son ilustrativas y seleccionadas; no estiman los efectos por semilla. La alternativa bilingüe de Canvas 2D ahora informa el tick, los precios CEX/piscina, el error, las reservas y su producto; las pruebas locales en móvil simularon contexto no disponible y pérdida/restauración en ambos idiomas sin desbordamiento horizontal. El modelo determinista 0.3.0 coincide con Python en 72 configuraciones de seguimiento (1.512 estados) y cinco casos de venta a distintas profundidades. Un port separado del modelo 0.4.0 coincide con Python en 144 trayectorias con semilla (3.024 estados), incluidas acciones de roles, orden de eventos, saldos, métricas y conservación. El componente del laboratorio y su contenido bilingüe pasan la comprobación TypeScript actual; sigue pendiente revisar su reproducción en navegador. Siguen pendientes la reproducción completa H3, el comportamiento desplegado, una auditoría integral de accesibilidad y la medición del rendimiento móvil. PinchTab no permitió usar la API del portapapeles.

Los resultados Monte Carlo archivados conservan sus identificadores y semillas históricas. Las preguntas aprobadas siguen en question-control.json. El issue #14 permanece abierto. La robustez con datos reservados y las repeticiones limpias de los protocolos sintéticos especificados ya se completaron. Sigue pendiente resolver los permisos CEX y una ventana de evaluación sincronizada y predeclarada, ampliar la evidencia/reproducción por trayectoria y completar las revisiones de accesibilidad e implementación. El issue #15 está cerrado tras registrar sus criterios de contribución y reproducibilidad; el issue #18 sigue el trabajo sobre insumos disponibles al predecir y estabilidad acotada.

## Estado de la copia de trabajo y la liberación — verificado el 2026-12-01

El árbol de fuentes declara espacio de trabajo/interfaz editorial `v0.1.12`, manuscrito `v0.8.12` e instantánea de historial de diseño `v21`. `HEAD` es `0881a8d` y `main` remoto es `24ae821`. La rama está dos commits por delante y uno por detrás de `origin/main`, pero ambos commits apuntan al mismo árbol de fuentes. Una comparación de tres puntos desde la base común muestra 2.956 archivos porque el contenido de la versión llegó por historias separadas; no hay diferencias netas entre los árboles confirmados y `main`. El PR #19 incorporó a `main` la corrección del flujo realizado y los hashes de protocolo. La etiqueta local anotada `v0.1.12` apunta al commit anterior `143df87`, por lo que no contiene esa corrección. La consulta de referencias de GitHub del 2026-12-01 muestra una etiqueta `v0.1.10`, ninguna etiqueta `v0.1.11`, `v0.1.12` ni `manuscript-v0.8.12`, y la versión publicada más reciente de GitHub es `v0.1.8`. Una etiqueta local no demuestra publicación. Hay instantáneas bilingües de fuentes desde v0.8.5 hasta v0.8.12; el índice de PDF registra parejas bilingües desde v0.8.8 hasta v0.8.12.

Este espacio de trabajo todavía no está listo para preparar un parche. No existe
`release-state.json`, así que no hay una liberación preparada. Las comprobaciones que se
sabe que fallan son:

- `pnpm version:check`: hay que sincronizar los resúmenes de los README y el historial
  español.
- `pnpm release:preparation:check --base origin/main`: el árbol confirmado de la rama
  coincide con `origin/main`, así que la comparación no encuentra archivos confirmados;
  este modo no incluye los cambios locales sin preparar. El control de archivos preparados
  se ejecuta en precommit y exigirá alcances preparados para esos cambios.
- `node scripts/check-manuscript-archive.mjs`: las fuentes activas de la tesis, el paquete
  fijado de reproducción `anonymous-v0.8.12` y el experimento CEX/DEX difieren del archivo
  v0.8.12; además, hay cambios pendientes en archivos del archivo histórico y deben
  restaurarse antes de preparar una nueva instantánea.
- `node scripts/check-ui-checkpoint.mjs`: la fuente web activa difiere del checkpoint v21.
- `pnpm --filter @tesis/web typecheck`: ahora pasa tras añadir las etiquetas
  estocásticas a ambos idiomas y declarar el texto del control de repetición. Esta
  comprobación de tipos no sustituye la revisión en navegador.

Ambas superficies tienen cambios. Para liberarlos todos hacen falta ambos alcances,
después de restaurar el archivo histórico v0.8.12, que debe permanecer inmutable. El
alcance del manuscrito crearía v0.8.13. Si se incluyen los cambios web actuales, el
alcance opcional de interfaz crearía el checkpoint v22 e incrementaría la versión del
espacio de trabajo/interfaz editorial a v0.1.13. Para liberar una sola superficie, la
otra debe coincidir primero con su instantánea vigente; si no, revierte esos cambios o
sepáralos en otra liberación. Una liberación solo del manuscrito conserva la versión de
interfaz v0.1.12; una liberación solo de interfaz conserva el manuscrito v0.8.12. Son
valores proyectados, no versiones preparadas o publicadas.

El [proceso de liberación](../docs/es/release-process.md) documenta el procedimiento
obligatorio, los alcances independientes de manuscrito/interfaz, los controles locales y
de CI, las etiquetas correspondientes y el estado actual de aplicación central. El árbol
de trabajo aún no está listo para una liberación; arriba se detallan las versiones y el
estado del archivo histórico.

El estado de GitHub se volvió a verificar el 2026-12-01: el [issue #14](https://github.com/edwardcalderon/Master-s-thesis/issues/14) sigue abierto para los permisos/validación empírica y el trabajo pendiente de navegador, accesibilidad e infraestructura; el [issue #15](https://github.com/edwardcalderon/Master-s-thesis/issues/15) está cerrado tras cumplir sus criterios académicos y de reproducción; el [issue #18](https://github.com/edwardcalderon/Master-s-thesis/issues/18) sigue abierto para definir el estado disponible al pronosticar y acotar el análisis de estabilidad; y el [PR #21](https://github.com/edwardcalderon/Master-s-thesis/pull/21) sigue abierto con un head distinto al de esta copia. El PR #21 sigue abierto para estos cambios del flujo de liberación. La propuesta añade el control de alcances, versiones independientes para manuscrito/interfaz y la comprobación de que las etiquetas apunten a commits ya integrados en la rama predeterminada; `main` conserva el flujo anterior hasta que se fusione el PR. La integración conectada de GitHub tiene permiso de escritura, pero no de administración; la API de protección de ramas respondió 403, así que no se pudieron confirmar los controles obligatorios. Una persona administradora debe verificar la protección de `main` y exigir la comprobación de liberación antes de tratarla como condición bloqueante para fusionar. Cerrar el #15 no cierra el trabajo de los #14 y #18.

## Control de cambios de las preguntas

La pregunta principal y las subpreguntas de evaluación H2/H3 están bloqueadas en ambas
ediciones. Cada compilación del manuscrito ejecuta la verificación y un flujo de pull
request revisa los cambios en esas secciones. Una modificación sin registro aprobado hace
fallar la comprobación.

Para cambiar una pregunta se requiere aprobación explícita del autor de la tesis o de la
dirección. Añade un nuevo registro aprobado a thesis/question-control.json con la persona
que aprueba, la fecha, la motivación y la procedencia (por ejemplo, un documento de
retroalimentación aprobado, un acta o un issue); luego actualiza el texto marcado en inglés
y español y la redacción aprobada del registro. No sobrescribas los registros anteriores.
Ejecuta la verificación con:

```bash
pnpm thesis:questions:check
```

La verificación compara el texto marcado con el último registro aprobado y comprueba en los
pull requests que los registros anteriores permanezcan intactos. Valida la procedencia
registrada, pero no autentica a la persona indicada como aprobadora. Para exigir el
consentimiento, los cambios deben tramitarse mediante pull requests con aprobación requerida
por las reglas de protección de la rama del repositorio.

## Compilar ambos PDF

Desde este directorio:

```bash
make pdf
```

El objetivo comprueba primero que ambas fuentes declaren los idiomas requeridos, la misma revisión del manuscrito, la misma versión del espacio de trabajo y el mismo orden de capítulos. Después compila ambos PDF. CI publica el par como `master-thesis.pdf` y `master-thesis.es.pdf`.

La compilación ejecuta también `python3 ../scripts/check-thesis-layout.py`. Requiere Poppler (`pdftotext`) y rechaza una pregunta dividida entre páginas o separada de su título. También comprueba que cada resumen y sus palabras clave permanezcan juntos en una página e informa el espacio vertical que ocupan.

## Copias anónimas para evaluación doble ciego

Genera solo el PDF anónimo actual en inglés o español:

```bash
pnpm thesis:pdf:en-blind
pnpm thesis:pdf:es-blind
```

Para generar ambas copias anónimas sin compilar primero las ediciones con nombre:

```bash
make -C thesis pdf-blind
```

Para compilar las dos ediciones con nombre e incluir a demanda las dos copias anónimas:

```bash
make -C thesis pdf BLIND=1
# equivalente:
pnpm thesis:pdf:blind
```

Los archivos resultantes son thesis/build/manuscript-en-double-blind.pdf y
thesis/build/manuscrito-es-doble-ciego.pdf. El proceso oculta nombres, directores,
programa, institución y ubicación de las portadas; limpia los metadatos de autoría del PDF;
anonimiza la autocita del repositorio y los identificadores de ejecución, hashes y rutas
locales que podrían revelar el repositorio. Después busca esos marcadores en el texto
extraído de cada PDF y comprueba que la pregunta de investigación completa quede en una
página con su encabezado. Las fuentes de cada idioma conservan la misma pregunta de
investigación.

## Mantenimiento de la traducción

Al cambiar una revisión del manuscrito, actualiza primero la fuente en inglés y traduce el mismo contenido al español antes de publicar. Mantén alineados el orden de las secciones, las ecuaciones, tablas, figuras, citas, valores reportados y limitaciones. Traduce o explica las etiquetas en inglés incrustadas en las figuras. Ejecuta `pnpm language:check` desde la raíz del repositorio y luego compila con `make -C thesis pdf`.

El borrador del 29 de octubre informó cifras preliminares de la ruta fuente ausente `experiments/cex_dex_preliminary/`. La revisión v0.3.0 las reemplazó como evidencia activa por resultados trazables del MVP determinista y estocástico; conserva los valores y la figura anteriores en `versions/v0.2.0/`, marcados explícitamente como no verificados. Las nuevas ejecuciones no reproducen la tabla antigua. Consulta el [plan del MVP](../docs/es/mvp-plan.md) y el [ejecutor](../experiments/cex_dex_mvp/README.es.md).

---

[English](README.md)
