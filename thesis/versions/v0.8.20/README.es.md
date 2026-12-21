# Manuscrito de tesis

La edición en inglés es la principal. Cada revisión del manuscrito debe incluir una traducción al español. Ambas ediciones comparten la revisión del manuscrito y se compilan y publican juntas.

- Fuente en inglés: `main.tex` y `chapters/`
- Traducción obligatoria al español: `es/main.tex` y `es/chapters/`
- PDF en inglés: `main.pdf`
- PDF en español: `es/main.pdf`

## Marco de investigación aprobado

El título, la pregunta de investigación, el objetivo general y los seis objetivos específicos son los de la propuesta de tesis presentada el 22 de julio de 2026. Son la única redacción aprobada, no pueden modificarse con una edición del manuscrito, y el manuscrito los lleva sin cambios en ambas ediciones. Véase [el marco de investigación aprobado](../docs/es/approved-research-framework.md). El manuscrito tiene ocho capítulos: introducción, sistemas complejos y micromundos, estado del arte, especificación ODD, diseño experimental con verificación y validación, resultados, discusión, y conclusiones con limitaciones y trabajo futuro. Los anexos técnicos siguen a los capítulos.

## Estado de la investigación — verificado el 2026-12-17

### Estado resumido

| Área | Estado actual |
| --- | --- |
| Aporte de la tesis | Un micromundo multi-agente documentado y reproducible de un mercado híbrido CEX/DEX simplificado, con un análisis controlado de cómo la capacidad finita de arbitraje y el retiro de liquidez determinan el seguimiento y la persistencia. No establece comportamiento de mercado ni decisiones de proveedores. |
| Evidencia | 13.500 trayectorias principales pareadas y 172.800 trayectorias de confirmación con semillas nuevas en 576 celdas. Cuatro ejecuciones desde archivos limpios reproducen los 50 artefactos fijados, incluida una ejecución reciente desde el paquete archivado en v0.8.13. |
| Laboratorio web | Hay evidencia agregada H1-H3 y trayectorias 3D/2D seleccionadas; son ilustrativas, no estimaciones independientes. Una comprobación dirigida del enlace para saltar al contenido pasó en la publicación anterior v29; la interfaz publicada actual es v0.1.22/checkpoint v33. Siguen pendientes la revisión integral con tecnología de asistencia y la medición en dispositivo físico. |
| App MVP | El código Expo/PocketBase está integrado. La comprobación de Azure del 2026-12-02 encontró un App Service Linux F1 opcional activo, pero ninguna máquina virtual Compute; por tanto, el despliegue del MVP y las verificaciones de OTP/feed, límites de red, copias y dispositivos siguen pendientes en el #44. |
| Validación externa | No se ha ejecutado una evaluación sincronizada de mercado. Los derechos de datos CEX y el protocolo de evaluación siguen sin resolverse; DATA-001 está pausado y no se recopilaron ni analizaron datos de mercado. |
| Revisión pendiente | Los modelos 0.3.0 y 0.4.0 conservan las comprobaciones de paridad ya documentadas. La versión desplegada pasó verificaciones dirigidas de respuesta, ruta, idioma, movimiento reducido y nombres de controles; siguen pendientes la revisión integral con tecnología de asistencia y la medición del rendimiento en dispositivo físico. En THESIS-006, el autor indicó evaluar por separado ambos objetivos de pronóstico; la revisión de la dirección, incluidas las hipótesis de agentes representativos/ODD, no está documentada y el protocolo no está congelado. H3 sigue siendo una comparación agregada, no una reproducción fiel por evento. |
| Preparación de versión | Etiquetas publicadas: manuscrito v0.8.14 (`manuscript-v0.8.14`) e interfaz v0.1.22/checkpoint v33 (`v0.1.22`, PR #33). El manuscrito v0.8.17 es un candidato preparado y sin publicar: no tiene fusión ni etiqueta, y las versiones v0.8.15 y v0.8.16 nunca existieron como instantáneas ni etiquetas. |
| Revisión editorial | La [revisión editorial del 2026-12-13](editorial-reviews/2026-12-13.md) registra definiciones de primer uso, notación y gráficos de resultados añadidos sin nuevas simulaciones. También lista cinco reformulaciones propuestas de los objetivos, pendientes de aprobación del autor y no adoptadas; la redacción aprobada sigue bloqueada en [research-control.json](research-control.json). |
| Seguimiento | El issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) es el seguimiento único y consolidado del trabajo pendiente; reemplaza a #14, #23, #39 y #42, que están cerrados y se conservan como registro. El #15 está cerrado tras completar la auditoría de manuscrito y reproducción v0.8.13. Los #16, #18 y #22 se cerraron como trackers duplicados; sus tareas restantes siguen en #44. Los PR #20, #21 y #24–#30 están integrados. |

Este estado separa la evidencia sintética completada del trabajo pendiente de validación externa y calidad del producto. “Reproducible” se refiere aquí a los artefactos y protocolos indicados; no implica validación de mercado.

Las fuentes activas en inglés y español declaran v0.8.17, un candidato preparado que no se ha fusionado ni etiquetado; el manuscrito publicado sigue siendo v0.8.14. La instantánea y los PDF de v0.8.14 permanecen intactos, y v0.8.17 está archivada en [versions/v0.8.17/](versions/v0.8.17/) con sus fuentes bilingües y PDF nominales. El candidato incluye la revisión editorial del 2026-12-13: definiciones explicativas, gráficos de resultados regenerados a partir de CSV archivados, superíndices compactos D y C en los precios y las siglas DEX y CEX desarrolladas en el resumen de la notación. No añade evidencia de simulación, datos de mercado ni un protocolo de pronóstico. El historial de revisiones del manuscrito está en [CHANGELOG.es.md](CHANGELOG.es.md) (inglés: [CHANGELOG.md](CHANGELOG.md)). El modelo es un sistema CEX/DEX sintético y sin comisiones: el CEX aporta un precio de referencia exógeno y el DEX es una piscina de producto constante con dos activos. Los agentes siguen reglas y un orden de actualización fijo; la capacidad de arbitraje es finita por tick y el escenario prescribe un retiro único de liquidez. El aporte es una comparación acotada y específica del modelo sobre cómo la capacidad limitada de arbitraje y un retiro prescrito afectan el error de seguimiento y su persistencia después de un retorno sostenido a la banda de tolerancia. No afirma estudiar por primera vez la interacción CEX/DEX: trabajos previos sobre AMM y modelos basados en agentes ya analizan arbitrajistas, proveedores de liquidez y cambios de liquidez. La comparación actual de literatura nombra el análisis de AMM basado en agentes de Angeris et al. y el modelo de coexistencia entre libro de órdenes y AMM de Aoyagi e Ito para delimitar que esta tesis trata el CEX como referencia exógena y no modela un libro de órdenes ni la elección endógena de mercado. El modelo no estima la decisión de retiro de un proveedor ni demuestra desempeño de mercado.

El experimento principal comprende 13.500 trayectorias pareadas de 20 ticks. La confirmación con semillas nuevas cubre 576 celdas y 172.800 trayectorias; 206 celdas tienen una cobertura de recuperación con seguimiento inferior al 95 %, por lo que las tasas condicionales de salida se informan junto con esa cobertura. Son trayectorias pareadas de simulación, no observaciones independientes de mercado.

La versión v0.8.8 añadió la comprobación reservada de la razón configurada en recuperación; la v0.8.9 añadió el barrido de 432 celdas sobre flujo estocástico y umbrales de retiro; la v0.8.10 añadió una comprobación reservada con desplazamiento DEX realizado por evento dividido por la capacidad correctiva opuesta restante. La revisión v0.8.11 acota la afirmación de novedad mediante una comparación focalizada de mecanismo, datos, unidad de análisis, fricciones, intervención y validación. La revisión v0.8.12 aplica la regla protocolaria de desplazamiento cero y vuelve a estimar el análisis por evento: Δ log loss +0.000585 (intervalo agrupado por semilla del 95 % [-0.000241,+0.001347]); Δ Brier +0.000243 [+0.000072,+0.000417]. No se observa la mejora preespecificada del log loss; la razón sigue siendo un descriptor condicionado al modelo, no un predictor validado. Ambas ediciones usan tick con coherencia y alinean la terminología y los valores reportados.

Todos los resultados siguen condicionados al modelo sintético. La reejecución exploratoria de la pregunta A reutiliza semillas de ingeniería; la comprobación focalizada de 1.800 trayectorias usa las semillas 3000--3299 y ensaya una profundidad, órdenes fijas, una regla de capacidad y tres choques. Su predicción se formuló después de resultados exploratorios y esas semillas también aparecen en la selección del mapa híbrido con otras condiciones. Las 0/900 salidas sin pánico concuerdan con la Proposición 2 en esa configuración; no son una estimación con límite de confianza ni una validación general. El factorial THESIS-006 se completó con semillas nuevas (5100--5399; 172.800 trayectorias). La comprobación de la razón configurada usa 425 celdas/semillas de ajuste y 151 celdas reservadas con 300 semillas nuevas. El barrido v0.8.9 de flujo/retiro usa 432 celdas, 129.600 trayectorias nuevas de confirmación y una repetición byte a byte. La comprobación corregida de la razón por evento conserva 100 semillas de ajuste y 300 de confirmación en la separación de 425/151 celdas; 38.646/45.300 trayectorias de confirmación fueron elegibles. Los 33.683 casos de desplazamiento cero con capacidad positiva, entre las 74.672 trayectorias elegibles de ajuste y confirmación, reciben una razón igual a cero y no se etiquetan como casos de capacidad nula. La repetición independiente reproduce las seis exportaciones numéricas byte por byte. El primer intento v0.8.10-r1 se excluye porque falló su paso final de procedencia; no se usan sus semillas 70400--70799. El paquete anónimo corregido tiene cuatro ejecuciones integrales desde archivos fuente limpios; los 50 artefactos deterministas coincidieron con los hashes aceptados y entre sí. La cuarta auditoría partió del paquete archivado en v0.8.13 el 2026-12-01 y coincidió con los 50 hashes fijados. Siguen abiertas la evaluación H3 con información disponible al predecir, la evaluación y permisos de eventos de mercado sincronizados, y las revisiones pendientes de accesibilidad, procedencia e infraestructura.

El piloto v0.8.1 de tres intercambios DEX públicos ya no se presenta como evidencia de la tesis y su cita de datos se retiró de la bibliografía activa. La fuente BibTeX contiene 87 registros; la bibliografía compilada contiene 56 elementos citados (55 trabajos académicos y un registro del repositorio).

La compilación local de producción se comprobó en Chromium sin interfaz gráfica el 2026-12-01: los archivos válidos de escenarios de seguimiento y profundidad completaron el ciclo de exportación e importación; las salidas importadas se recalcularon; los archivos mal formados, incompatibles, fuera de rango o demasiado grandes se rechazaron sin cambiar las entradas activas; se informaron los errores de cuota y seguridad del almacenamiento local; y las secciones de hallazgos y evidencia congelada permanecieron intactas. Una vista previa comprobó la reproducción H1 sincronizada en el tick 3, en inglés y español, además del selector de profundidad H2 y sus cuatro trayectorias almacenadas: pares emparejados de liquidez estática/retiro en profundidades 0,5 y 1,0. A profundidad 1, ambas trayectorias seleccionadas vuelven en el tick 3, tienen el mismo error máximo y no salen de la banda en los cinco ticks siguientes; al avanzar al tick 1, el pie del evento se actualiza en ambos idiomas. En una pantalla de 390×844 en español no hay desbordamiento horizontal. Estas trayectorias H2 son ilustrativas y seleccionadas; no estiman los efectos por semilla. La alternativa bilingüe de Canvas 2D ahora informa el tick, los precios CEX/piscina, el error, las reservas y su producto; las pruebas locales en móvil simularon contexto no disponible y pérdida/restauración en ambos idiomas sin desbordamiento horizontal. El modelo determinista 0.3.0 coincide con Python en 72 configuraciones de seguimiento (1.512 estados) y cinco casos de venta a distintas profundidades. Un port separado del modelo 0.4.0 coincide con Python en 144 trayectorias con semilla (3.024 estados), incluidas acciones de roles, orden de eventos, saldos, métricas y conservación. El componente del laboratorio y su contenido bilingüe pasan la comprobación TypeScript actual; sigue pendiente revisar su reproducción en navegador. H3 se mantiene como comparación agregada porque las fuentes no permiten una trayectoria fiel por evento; siguen pendientes el comportamiento desplegado, una auditoría integral de accesibilidad y la medición del rendimiento móvil. PinchTab no permitió usar la API del portapapeles.

Los resultados Monte Carlo archivados conservan sus identificadores y semillas históricas. Las preguntas aprobadas siguen en question-control.json. La robustez reservada y las repeticiones limpias de los protocolos sintéticos ya se completaron. El trabajo pendiente de investigación, despliegue de App, accesibilidad/rendimiento del laboratorio y gobernanza de versiones se registra en el [issue #44](https://github.com/edwardcalderon/Master-s-thesis/issues/44), que reemplaza a #14 y #23 (cerrados, conservados como registro). Los issues #16, #18 y #22 se cerraron como trackers duplicados; sus tareas pendientes se conservan en el #44. La auditoría v0.8.13 del #15 está completa y cerrada; el #17 también está completo.

## Estado de main y de la liberación — verificado el 2026-12-17

Manuscrito publicado: `manuscript-v0.8.14` con su archivo de PDF bilingües. Interfaz
publicada: `v0.1.22`/checkpoint v33, liberada desde el PR #33 en
`ca672f4358bab0ac6e6d38d40e062ae5d93807ae`. El manuscrito v0.8.17 está preparado en el
árbol de trabajo y no se considera publicado hasta que su pull request se fusione y se
cree la etiqueta `manuscript-v0.8.17` sobre el commit fusionado. La API de GitHub informa
`main` sin protección y sin conjuntos de reglas, por lo que la comprobación de verificación
de liberación aún no se exige como barrera de fusión. Las fechas se registran en el
changelog, no en identificadores de versión ni nombres de PDF.

El issue #15 está cerrado tras la auditoría de manuscrito y reproducción v0.8.13; la v0.8.14 es una aclaración posterior del resumen. El #44
es el seguimiento único y consolidado; el #14 y el #23 están cerrados y se conservan como registro.
DATA-001 sigue pausado: no se recopilaron ni analizaron datos de mercado. El autor indicó
evaluar ambos objetivos de pronóstico por separado, pero no hay constancia de aprobación
de la dirección sobre esos objetivos ni sobre los supuestos ODD/agentes representativos;
el protocolo THESIS-006 sigue en borrador y no autoriza nuevas ejecuciones.

## Control de cambios de las preguntas

La pregunta de investigación está bloqueada en ambas ediciones, y el título, el objetivo
general y OE1–OE6 están bloqueados en `research-control.json`. Cada compilación del
manuscrito ejecuta la verificación y un flujo de pull request revisa los cambios en las
secciones protegidas. Una modificación sin registro aprobado hace fallar la comprobación.

Un cambio exige autorización escrita de los directores, del comité asesor o de la
Facultad, y luego el procedimiento de aprobación del repositorio en
[control de cambios de investigación](../docs/es/research-change-control.md). Añade un
nuevo registro aprobado a thesis/question-control.json y a thesis/research-control.json
con la persona que aprueba, la fecha, la motivación y la procedencia; luego actualiza el
texto marcado en inglés y español y la redacción aprobada del registro. No sobrescribas
los registros anteriores. Ejecuta la verificación con:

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
