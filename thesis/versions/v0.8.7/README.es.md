# Manuscrito v0.8.7

Revisión bilingüe secuencial posterior a v0.8.6. La versión de espacio de trabajo v0.1.11 sigue como candidata sin publicar; aún no se ha creado una etiqueta ni una versión porque los issues #14 y #15 siguen abiertos.

Esta revisión añade los resultados del factorial congelado THESIS-006: 576 celdas, 300 semillas nuevas de confirmación (5100–5399), 172,800 trayectorias, contrastes pareados predeclarados y una segunda ejecución idéntica byte a byte. Informa la cobertura de recuperación con seguimiento junto con los resultados condicionales y limita las conclusiones al modelo sintético sin comisiones. La pregunta de investigación aprobada no cambia.

Los registros por trayectoria, resúmenes por celda, contrastes por semilla, manifiestos, protocolo y comprobación de reproducibilidad se conservan en `figures/data/thesis006_factorial/`. El código de análisis y la configuración están en `experiments/cex_dex_mvp/`; el comando canónico desde la raíz del repositorio es:

    python3 experiments/cex_dex_mvp/analyze_thesis006_factorial.py --stage confirmation

Siguen pendientes la evaluación predictiva incremental de la razón de presión, el paquete anónimo reproducible desde un checkout limpio, la evidencia de eventos de mercado sincronizados, la revisión de accesibilidad del replay y las comprobaciones de infraestructura. Consulta `SNAPSHOT.md` para conocer la procedencia y el alcance.

[English](README.md)
