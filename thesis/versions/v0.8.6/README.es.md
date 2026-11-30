# Manuscrito v0.8.6

Instantánea inmutable del manuscrito bilingüe y la evidencia preparada junto con la versión candidata, aún sin publicar, del espacio de trabajo v0.1.11. Conserva la pregunta de investigación aprobada y aclara las proposiciones, las dimensiones de los escenarios, la secuencia de eventos, los resultados y los límites de la evidencia.

El seguimiento H2 contiene 1.800 trayectorias: 300 semillas emparejadas en cada una de tres celdas de choque, con pánico activo y desactivado. En la variante sin pánico, el recuento observado es 0/300 por celda y 0/900 en conjunto. Son verificaciones deterministas de reglas bajo una configuración sintética, no estimaciones del comportamiento de mercado ni una validación general de la razón de presión. El protocolo indica que la hipótesis se formuló después del análisis exploratorio; congela únicamente esta replicación con semillas nuevas.

Las trayectorias, el resumen y el manifiesto guardados están en `data/capacity_ratio_confirmation_*`. El comando canónico de reproducción, desde la raíz del repositorio, es:

    python3 experiments/cex_dex_mvp/analyze_capacity_ratio_confirmation.py

El diseño factorial más amplio, la reproducción de datos de mercado y el paquete anónimo de punta a punta siguen como trabajo posterior. Consulta `SNAPSHOT.md` para conocer la procedencia y el alcance.

[English](README.md)
