# Manuscrito de tesis

La edición en inglés es la principal. Cada revisión del manuscrito debe incluir una traducción al español. Ambas ediciones comparten la revisión del manuscrito y se compilan y publican juntas.

- Fuente en inglés: `main.tex` y `chapters/`
- Traducción obligatoria al español: `es/main.tex` y `es/chapters/`
- PDF en inglés: `main.pdf`
- PDF en español: `es/main.pdf`

## Estado actual de la investigación y las versiones

La tesis es un estudio sintético y acotado del seguimiento de precios en una piscina DEX de producto constante cuando el precio CEX actúa como referencia externa. La evaluación principal contiene 13.500 trayectorias simuladas durante 20 ticks. Un factorial de robustez congelado por separado cubre 576 celdas y 172.800 trayectorias de confirmación con semillas nuevas. El aporte principal es el análisis de la interacción especificada entre capacidad de arbitraje por tick, un retiro prescrito de liquidez y la persistencia del seguimiento después del retorno. Estos resultados describen el modelo; no demuestran conducta de mercados activos, decisiones de proveedores ni desempeño operativo.

La revisión actual del manuscrito es `v0.8.12`; la versión del espacio de trabajo/proyecto es `v0.1.12`. El PR #19 fusionó esta versión del proyecto en `main`, pero aún no se han publicado la etiqueta Git ni la versión de GitHub correspondientes. El índice conserva los PDF bilingües de `v0.8.8` a `v0.8.12`. La instantánea actual del código de la interfaz editorial es `v22`; estos números registran el historial de interfaz, no versiones semánticas. En la revisión actual del estado, el issue #14 sigue abierto y el issue #15 está cerrado.

La revisión bilingüe actual del manuscrito es v0.8.12. Conserva las proposiciones analíticas y las preguntas de evaluación acotadas, presenta la condición suficiente de persistencia por trayectoria y acompaña los resultados con inventarios de experimentos y límites de evidencia. La versión v0.8.8 añadió la comprobación reservada de la razón configurada en recuperación; la v0.8.9 añadió el barrido de 432 celdas sobre flujo estocástico y umbrales de retiro; la v0.8.10 añadió una segunda comprobación reservada que usa el desplazamiento DEX realizado por evento dividido por la capacidad correctiva opuesta restante. La revisión v0.8.12 corrige la codificación protocolaria del desplazamiento cero y vuelve a estimar esta comprobación: Δ log loss +0.000585 (intervalo bootstrap del 95 % agrupado por semilla [-0.000241,+0.001347]); Δ Brier +0.000243 [+0.000072,+0.000417]. No se cumple el criterio preespecificado de mejora del log loss. La razón sigue siendo un descriptor condicionado al modelo, no un predictor validado. La revisión v0.8.11 reemplaza el encuadre amplio de novedad por una comparación bilingüe focalizada en mecanismo, datos, unidad de análisis, fricciones, intervención y validación, y presenta la evaluación capacidad-retiro como aporte principal; no añade experimentos ni evidencia de mercado. Ambas ediciones usan tick con coherencia y alinean la terminología y las cifras.

Todos los resultados siguen condicionados al modelo sintético. La reejecución exploratoria de la pregunta A reutiliza semillas de ingeniería; la comprobación focalizada de 1.800 trayectorias usa las semillas 3000--3299 y ensaya una profundidad, órdenes fijas, una regla de capacidad y tres choques. Su predicción se formuló después de resultados exploratorios y esas semillas también aparecen en la selección del mapa híbrido con otras condiciones. Las 0/900 salidas sin pánico concuerdan con la Proposición 2 en esa configuración; no son una estimación con límite de confianza ni una validación general. El factorial THESIS-006 se completó con semillas nuevas (5100--5399; 172.800 trayectorias). La comprobación de la razón configurada usa 425 celdas/semillas de ajuste y 151 celdas reservadas con 300 semillas nuevas. El barrido v0.8.9 de flujo/retiro usa 432 celdas, 129.600 trayectorias nuevas de confirmación y una repetición byte a byte. La comprobación corregida de la razón por evento conserva 100 semillas de ajuste y 300 de confirmación en la separación de 425/151 celdas; 38.646/45.300 trayectorias de confirmación fueron elegibles. Los 33.683 casos de desplazamiento cero con capacidad positiva, entre las 74.672 trayectorias elegibles de ajuste y confirmación, reciben una razón igual a cero. La repetición independiente reproduce las seis exportaciones numéricas byte por byte. El primer intento v0.8.10-r1 se excluye porque falló su paso final de procedencia; no se usan sus semillas 70400--70799. El paquete anónimo de reproducción superó una ejecución integral que verificó los 50 artefactos deterministas fijados. Siguen abiertas la evaluación H3 con información disponible al predecir, la evaluación y permisos de eventos de mercado sincronizados, y las revisiones pendientes de accesibilidad, procedencia e infraestructura.

El piloto v0.8.1 de tres intercambios DEX públicos ya no se presenta como evidencia de la tesis y su cita de datos se retiró de la bibliografía activa. La fuente BibTeX contiene 87 registros; la bibliografía compilada contiene 56 elementos citados (55 trabajos académicos y un registro del repositorio).

Los resultados Monte Carlo archivados conservan sus identificadores y semillas históricas. La versión del espacio de trabajo sigue separada en el archivo raíz VERSION. Las instantáneas v0.8.5--v0.8.12 conservan fuentes bilingües secuenciales; v0.8.9 registra el barrido de flujo/retiro, v0.8.10 añade la comprobación por evento, v0.8.11 documenta la revisión de contribución y literatura, y v0.8.12 corrige y vuelve a estimar la característica de flujo realizado. Las preguntas aprobadas siguen en question-control.json. El issue #14 permanece abierto y el #15 está cerrado. La versión v0.1.12 se fusionó mediante el PR #19; todavía no se publicaron su etiqueta Git ni su versión de GitHub. La instantánea actual del código de interfaz editorial es v22.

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
