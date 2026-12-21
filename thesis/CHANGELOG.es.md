# Historial del manuscrito

Historial de revisiones del manuscrito bilingüe de la tesis, de la más reciente a la más antigua. Cada revisión aplica a las ediciones en inglés y español a la vez y se archiva en [`versions/`](versions/) con sus fuentes y su par de PDF ([archivo de PDF](versions/PDF_ARCHIVE.md)).

Las revisiones del manuscrito son independientes de la versión del espacio de trabajo e interfaz editorial registrada en el [CHANGELOG.es.md](../CHANGELOG.es.md) raíz. Las entradas nuevas las escribe `pnpm release:patch -- --manuscript`, y los README raíz reflejan la más reciente. [English](CHANGELOG.md). Una entrada describe una revisión que solo está publicada cuando existe en GitHub su etiqueta `manuscript-vX.Y.Z`. Las entradas anteriores a v0.8.17 se reconstruyeron a partir de sus registros `SNAPSHOT.md` archivados; no existe instantánea ni etiqueta para v0.8.15 ni v0.8.16.

## [v0.8.20] - 2026-12-21

### Resumen

- Reescribe el manuscrito en torno a la propuesta aprobada: el título, la pregunta de investigación, el objetivo general y OE1-OE6 aprobados son la redacción rectora, y la especificación ODD, el diseño experimental, los resultados, la discusión y las conclusiones se reorganizan en ocho capítulos; los resultados previos se conservan como análisis de apoyo.

## [v0.8.19] - 2026-12-18

### Resumen

- Restituye el título de la propuesta aprobada y prepara la redacción actual de objetivos y pregunta para revisión de los directores

## [v0.8.18] - 2026-12-18

### Resumen

- Adopta las cinco reformulaciones aprobadas de los objetivos (general y OE1-OE4) como decisión de investigación RC-2026-12-17-objective-wording, aprobada por el mantenedor principal. El objetivo general prioriza el resultado científico; el OE1 explicita el simulador y sus criterios de verificación; el OE2 separa el referente aislado derivado de la comparación simulada; el OE3 se alinea con el factorial completado de 576 celdas; el OE4 precisa los objetivos y horizontes predictivos y la limitación de la trayectoria futura de referencia. Se alinea el texto dependiente. No cambian preguntas, proposiciones, niveles de factores, resultados ni la autorización de trabajo de pronóstico.

## [v0.8.17] - 2026-12-13

### Resumen

- Usar superíndices compactos D y C en los precios en ambas ediciones y desarrollar las siglas de intercambio descentralizado (DEX) y centralizado (CEX) en el resumen de la notación.

## [v0.8.14] - 2026-12-02

### Resumen

- Aclarar las dos comprobaciones de persistencia sin pánico y sus reglas de capacidad.

## [v0.8.13] - 2026-12-01

### Resumen

- Aclarar la contribución bilingüe de la tesis y los límites de la evidencia; alinear el manuscrito, los resúmenes del sitio de investigación y la evidencia reproducible en el navegador.

## [v0.8.12] - 2026-11-30

### Resumen

- Corregir el protocolo de flujo realizado cuando el desplazamiento del DEX dentro del tick es cero, regenerar las 87.800 trayectorias asignadas y reportar el resultado reservado corregido: no se cumple el criterio de log-pérdida (diferencia +0,000585, intervalo de 95% por conglomerados de semillas [-0,000241; +0,001347]).
- Reparar los anclajes SHA-256 de protocolo del paquete de reproducción anónimo; los 50 artefactos deterministas fijados coinciden al repetir la ejecución.

## [v0.8.11] - 2026-11-30

### Resumen

- Sustituir el planteamiento amplio de novedad por una comparación de seis dimensiones (mecanismo, datos, unidad de análisis, fricciones, intervención y validación) y alinear la jerarquía de contribuciones en ambas ediciones. Sin experimentos ni evidencia nuevos.

## [v0.8.10] - 2026-11-30

### Resumen

- Añadir la comprobación de predicción de presión por flujo realizado a nivel de evento con semillas nuevas (protocolo 0.8.10-r2, 45.300 trayectorias reservadas): la razón realizada desplazamiento/corrección no mejoró el modelo aditivo de entradas crudas. Es evidencia sintética y posterior a los hechos bajo el modelo sin comisiones.

## [v0.8.9] - 2026-11-30

### Resumen

- Añadir el barrido de sensibilidad a flujos estocásticos y retiros de proveedores de liquidez (432 celdas, 300 semillas nuevas de confirmación, 129.600 trayectorias), reproducido byte a byte; los efectos varían según el contexto emparejado y no se establece un umbral calibrado con mercado.

## [v0.8.8] - 2026-11-30

### Resumen

- Añadir la comprobación reservada de predicción con la razón de presión (151 celdas no vistas, 300 semillas nuevas, 87.800 trayectorias asignadas): la variable de razón no cumplió el criterio de log-pérdida predeclarado. Es evidencia condicionada al simulador sintético, no validación de mercado.
