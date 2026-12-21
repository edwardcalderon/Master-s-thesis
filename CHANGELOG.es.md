## [0.1.25] - 2026-12-21

### Resumen

- Reescribe el manuscrito en torno a la propuesta aprobada: el título, la pregunta de investigación, el objetivo general y OE1-OE6 aprobados son la redacción rectora, y la especificación ODD, el diseño experimental, los resultados, la discusión y las conclusiones se reorganizan en ocho capítulos; los resultados previos se conservan como análisis de apoyo.
- Muestra la pregunta de investigación y el título aprobados, y rotula las dos preguntas de evaluación anteriores como análisis de apoyo en el registro de evidencia y la lista de reproducibilidad.

## [0.1.24] - 2026-12-18

### Resumen

- Restituye el título de la propuesta aprobada y prepara la redacción actual de objetivos y pregunta para revisión de los directores
- Sincroniza el sitio bilingüe y los metadatos de citación con el título aprobado de la tesis

## [0.1.23] - 2026-12-18

### Resumen

- Explorador bilingüe de evidencia con contrastes pareados, grillas de recuperación, recuentos de elegibilidad y descargas JSON enlazadas a las fuentes

## [0.1.22] - 2026-12-08

### Resumen

- Corregir la selección del kernel público de JupyterLite

## [0.1.21] - 2026-12-08

### Resumen

- Corrige la apertura de cuadernos e incluye el proxy de JupyterHub.

## [0.1.20] - 2026-12-08

### Resumen

- Añade un laboratorio de tesis y cuadernos interactivos bilingües en el navegador.

## [0.1.19] - 2026-12-08

### Resumen

- Añade un espacio bilingüe de cuadernos en el navegador y un laboratorio de tesis.

## [0.1.18] - 2026-12-03

### Resumen

- Añade un enlace localizado para saltar al contenido y un destino principal enfocable en la página de investigación.

## [0.1.17] - 2026-12-03

### Resumen

- Mejorar la disposición del simulador con semilla en tabletas y móviles

## [0.1.16](https://github.com/edwardcalderon/Master-s-thesis/compare/v0.1.15...v0.1.16) (2026-12-02)

### Resumen

- Corregir la disposición del simulador con semilla en escritorio, tableta y móvil, y separar con claridad las etiquetas y los valores métricos.
- Añadir una ruta local al simulador, cargar de forma diferida las vistas interactivas y ofrecer un comando de desarrollo local concurrente.
- Verificar la procedencia de los escenarios y exigir una afirmación explícita de permiso escrito antes de adquirir datos empíricos de CEX. No se recopilaron datos de mercado.

## [0.1.15] - 2026-12-02

### Resumen

- Añade procedencia verificable de escenarios y controles de teclado accesibles en el simulador.
- Recupera el diseño adaptable completo del simulador ABM con semilla, la reproducción 3D, sus métricas y controles.

## [0.1.14] - 2026-12-01

### Resumen

- Añade un panel interactivo y bilingüe para el simulador.

## [0.1.13] - 2026-12-01

### Resumen

- Delimitar el aporte y los límites de evidencia en la tesis bilingüe; sincronizar manuscrito, resúmenes del sitio y reproducciones de evidencia.
- Mejorar la evidencia adaptable, los controles de reproducción, la procedencia de datos y el micromundo 3D compartido en ambas lenguas.

## [0.1.12] - 2026-11-30

### Añadido

- Se añadió un paquete de reproducción fijado y ejecutable solo con las fuentes, además de las versiones archivadas del manuscrito hasta v0.8.12, con sumas de verificación y procedencia de los análisis sintéticos publicados.
- Se incorporaron al sitio la versión vigente del manuscrito, los resúmenes bilingües y enlaces a los datos principales y manifiestos de ejecución del repositorio.

### Cambiado

- Se actualizó el manuscrito bilingüe a v0.8.12 con la codificación corregida del desplazamiento cero y el análisis regenerado del flujo realizado. La versión del proyecto se mantiene separada en v0.1.12.
- Se mejoró la interfaz adaptable de investigación: explicación paso a paso del modelo, reproducción del ejemplo interactivo, diagramas reutilizables del sistema en 3D y un panel de datos más selectivo.

### Corregido

- Se sustituyeron las descargas redundantes de archivos intermedios por enlaces directos a los principales datos versionados y manifiestos que ya están en el repositorio.
- Se aclaró la diferencia entre resultados sintéticos reproducibles y el trabajo pendiente sobre validación empírica, objetivo predictivo y alcance del modelo; SIM-001 y THESIS-006 siguen en curso.


## [Sin publicar]

### Añadido

- Se añadió un flujo de parche con alcances para versionar por separado el manuscrito y la interfaz editorial, archivar los PDF bilingües y las instantáneas de interfaz cuando se elijan, y verificar la paridad del archivo antes de commits y pull requests.
- Se incorporaron los archivos PDF bilingües verificados de v0.8.8–v0.8.12 y se documentaron el alcance de evidencia y el estado actual de la tesis.

## [0.1.11] - 2026-11-29

### Añadido

- Se añadió una descripción bilingüe del estudio y secciones de evidencia sincronizadas con el manuscrito, con navegación académica más clara y vistas interactivas adaptables de la secuencia de seis etapas y del micromundo sintético.
- Se añadió el seguimiento H2 de la razón de capacidad y el factorial THESIS-006 de 576 celdas con 300 semillas pareadas nuevas (172,800 trayectorias), incluidas exportaciones por trayectoria, celda y contraste, y una comprobación de reproducción byte a byte.

### Cambiado

- Se revisaron secuencialmente los manuscritos en inglés y español a v0.8.7, con resultados factoriales e interacciones en ambos idiomas y sin cambiar la pregunta de investigación aprobada; ambas ediciones y el resumen web quedaron alineados.
- Se actualizó la página inicial con jerarquía tipográfica académica, una línea continua de progreso por secciones, una interacción de seis etapas sin información duplicada y una vista reutilizable del micromundo 3D.

### Corregido

- Se corrigió el denominador del control de capacidad fija sin pánico: 0/300 en cada celda de choque y 0/900 en conjunto. Las comprobaciones deterministas de reglas ya no presentan límites inferenciales y las métricas exploratorias de desplazamiento quedan en el suplemento.
- Se mantuvo explícita la diferencia entre evidencia sintética y validación empírica futura; esta versión candidata no afirma desempeño en mercados ni capacidad predictiva general de la razón de presión.

## [0.1.10] - 2026-11-26

### Añadido

- Se añadió el experimento reproducible de mapa híbrido con banda, el protocolo congelado de selección y evaluación, hallazgos por semilla y exportaciones con hashes para el manuscrito bilingüe y el resumen interactivo del sitio.
- Se añadió verificación en Lean y un puente de aritmética racional exacta para el mecanismo CPMM, documentando el alcance de las pruebas y sus límites respecto de la estabilidad del simulador completo.

### Cambiado

- Se actualizó el manuscrito en inglés y español a v0.8.0 con la metodología no lineal/híbrida, resultados por condición, un análisis acotado de Lyapunov e implicaciones prácticas limitadas por la evidencia sintética.
- Se actualizaron las tareas de simulación y tesis para reflejar la evidencia y el trabajo de validación pendiente.

### Corregido

- Se aclaró que la mejora híbrida se concentra en arbitraje de baja capacidad y profundidad 2, no mejora la predicción de presión de flujo y no demuestra rendimiento en mercados reales.

## [0.1.9] - 2026-11-25

### Añadido

- Se añadió el manuscrito v0.6.0 con una sensibilidad de ingeniería preregistrada de 40.500 trayectorias con semillas nuevas, hashes de exportación e implicaciones acotadas para monitoreo y pruebas de estrés.
- Se añadieron comandos reproducibles de ejecución/exportación y pruebas para plazos de recuperación, salidas posteriores, escala de órdenes y ablación de pánico.
- Se repitieron los cinco flujos de experimentos existentes; los artefactos numéricos se reprodujeron byte por byte y pasaron las nueve invariantes mecánicas.

### Cambiado

- Se actualizaron en ambas ediciones las conclusiones, resúmenes, resultados, objetivos y trabajos futuros con los hallazgos actuales y una ruta concreta de validación con un par real. Se actualizaron los resúmenes bilingües del sitio y las tareas pendientes.

### Corregido

- Se mantuvo completa la pregunta de investigación junto a su título, se añadió una comprobación de maquetación renderizada y se eliminó de ambos anexos la nota editorial sobre sustitución de una fuente.
- Se distinguió el primer retorno del seguimiento terminal y de las salidas posteriores; se condicionó el efecto de poca profundidad a la escala de órdenes y la conducta de pánico.

## [0.1.8] - 2026-11-25

### Añadido

- Se añadió el plan de implementación SIM-002 para la reproducción visual 3D de los hallazgos del micromundo, trazas pareadas de eventos, exploración acotada de escenarios y escenarios guardados en el navegador. La función queda pendiente de implementación.
- Se definieron criterios de evidencia, accesibilidad, interfaz bilingüe, reproducibilidad y rendimiento, además del alcance de investigación independiente que requieren los mundos persistentes compartidos y los agentes evolutivos.

### Corregido

- Se concilió el registro de tareas y la transición de simulación con la evidencia confirmatoria de v0.5.0 y se corrigieron notas desactualizadas sobre la versión del manuscrito. Las versiones del manuscrito y del experimento se conservan.

# Registro de cambios

## [0.1.7] - 2026-11-24

### Añadido

- Se añadió la revisión v0.5.0 del manuscrito, reestructurada según la retroalimentación de la dirección: introducción en seis párrafos, planteamiento del problema y estado del arte, justificación, hipótesis, objetivos, metodología, resultados, discusión y conclusiones, trabajos futuros, bibliografía y anexos, en inglés y español.
- Se añadió el protocolo confirmatorio (`confirm.py`, `confirm_config.json`) con semillas de exploración y de confirmación disjuntas, inferencia pareada por semilla y corrección de Holm, y `export_thesis_data.py` para exportar los datos de figuras y tablas a `thesis/figures/data/`.
- Se añadió una auditoría de referencias (`thesis/literature-audit/`) que verifica cada una de las 87 entradas de la bibliografía con Crossref, arXiv o el editor y las ordena por relevancia.
- Se añadió la instantánea de fuentes v0.5.0 del manuscrito en `thesis/versions/`.

### Cambios

- Se reemplazaron los resultados del manuscrito por la ejecución confirmatoria `cex-dex-confirm-5b06486d695e`: H1 y H2 se sostienen en promedio, H2 solo con la menor profundidad, y H3 supera a la persistencia pero no a un autorregresivo escalar. Todos los resultados son sintéticos; no se alcanzó la precisión objetivo de H1.
- Se actualizaron el resumen, las palabras clave y la versión del sitio web según el nuevo manuscrito.
- Se actualizó la documentación de referencias, del experimento y de la tesis.

## [0.1.6] - 2026-11-13

### Cambios

- Se reordenó la página principal para mostrar el resumen del manuscrito antes del laboratorio de simulación, con navegación y numeración de secciones acordes.

## [0.1.5] - 2026-11-13

### Añadido

- Se añadieron al sitio los resúmenes y las palabras clave exactos de los manuscritos en inglés y español.
- Se añadieron verificaciones para mantener sincronizados el título web y los resúmenes con ambas ediciones del manuscrito.

### Cambios

- El artefacto de Pages publica únicamente los PDF finales en inglés y español.
- Se eliminaron las descargas directas de las fuentes LaTeX de la sección del manuscrito.

## [0.1.4] - 2026-11-13

### Añadido

- Se añadió un laboratorio bilingüe de simulación en el navegador para el seguimiento de precios E0/E1 y la comparación de profundidad E2, con controles acotados y datos del escenario copiables.
- Se añadieron SIM-001 para dar seguimiento a la simulación estática y THESIS-004 para auditar la redacción genérica de trabajo futuro.

### Cambios

- Se actualizó la página principal con los títulos oficiales de la tesis en inglés y español, se ubicó el laboratorio inmediatamente después del título y se redujo el texto introductorio.
- Se mejoró la presentación en pantallas estrechas para mostrar los resultados de la simulación antes de sus controles.

## [0.1.3] - 2026-11-12

### Cambios

- Se aclararon los resúmenes bilingües, la pregunta, los objetivos y los límites de la hipótesis del mapa reducido.
- Se corrigieron la descripción del escenario de liquidez adaptativa y la referencia ODD.
- Se registró la revisión sustantiva del manuscrito como v0.4.0 y se conservaron las instantáneas bilingües v0.3.1 y v0.4.0.

## [0.1.2] - 2026-11-12

### Añadido

- Superficies públicas en inglés y español para la aplicación, documentación, cuadernos y tesis, con inglés como idioma principal.
- Revisión local con refscan para ambas ediciones de la tesis y un fixture de evaluación etiquetado.
- Ejecutores reproducibles deterministas y estocásticos emparejados del MVP CEX/DEX, con un diagnóstico H1c reservado.

### Cambios

- Se actualizó el manuscrito bilingüe a v0.3.1 con resultados trazables del MVP, la taxonomía de cuatro roles aprobada por el autor y los límites explícitos del resultado H1c de 3/8.
- Se conservaron las fuentes v0.2.0 y v0.3.0; las cifras preliminares históricas siguen sin verificarse.

## [0.1.1] - 2026-10-15

### Cambios

- Se reorganizó el sitio público de la tesis como una sala de lectura académica con temas claro y oscuro.
- Se añadió un modo de lectura persistente con una columna más estrecha y menos distracciones.
- Se corrigió la detección de paquetes del sistema de versionado para sincronizar los manifiestos explícitos del espacio de trabajo antes de validar una versión.

## [0.1.0] - 2026-10-15

### Añadido

- Espacio de investigación público con pnpm y Turborepo.
- Borrador LaTeX de tesis v0.1.0 y flujo de publicación de PDF en GitHub Pages.
- Explorador de cuadernos, superficie de documentación y base de reproducibilidad.

---

[English](CHANGELOG.md)
