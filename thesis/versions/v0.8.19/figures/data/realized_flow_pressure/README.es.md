# Predicción de presión con flujo realizado por evento (0.8.10-r2)

Esta comprobación sintética reservada compara la regresión logística aditiva preespecificada de variables crudas con el mismo modelo más una razón compacta entre el desplazamiento realizado del precio DEX durante un tick y la capacidad correctiva restante en dirección opuesta. La variable candidata usa únicamente el tick de recuperación; el resultado de cinco ticks comienza después de ese punto. Es una comprobación predictiva condicionada al modelo, no una validación de mercado ni una regla operativa.

## Diseño y resultado aceptados

- Protocolo: `protocol_0.8.10-r2.md`; configuración exacta: `configuration_0.8.10-r2.json`.
- 425 celdas de ajuste × 100 semillas nuevas (42.500 trayectorias); 151 celdas reservadas × 300 semillas nuevas (45.300 trayectorias).
- Los casos completos de ajuste y confirmación, métricas, coeficientes, resúmenes por celda/semilla, manifiestos congelados, copias de fuentes y manifiestos de ejecución están en `primary/` y `repeat/`.
- Los seis archivos numéricos se repiten byte por byte; los SHA-256 y la asignación de semillas están en `reproducibility_0.8.10-r2.json`.
- La confirmación tuvo 38.646 trayectorias elegibles tras la recuperación (85,31 % de cobertura) y 14.864 salidas en cinco ticks (38,46 % de las elegibles). La corrección de la regla para desplazamiento cero reclasificó 33.683 de las 74.672 trayectorias elegibles de ajuste y confirmación: pasaron de un indicador falso de capacidad cero a $R^{realized}_t = 0$. Ninguna trayectoria elegible de confirmación carecía realmente de capacidad correctiva. La diferencia de pérdida logarítmica (modelo aumentado menos base) es +0,000585 (intervalo bootstrap por conglomerados de semilla del 95 % [-0,000241, +0,001347]); la diferencia de Brier es +0,000243 ([+0,000072, +0,000417]). La razón no cumple el criterio preespecificado de mejora en pérdida logarítmica.
- El protocolo 0.8.10-r1 usó las semillas 70400–70799, pero falló al crear el manifiesto final por un nombre desactualizado del analizador. No se inspeccionaron ni aceptaron sus archivos de métricas; la ejecución fallida completa se conserva en `excluded_r1/` solo para auditoría. El registro de exclusión está en `excluded_r1_attempt.json`; esas semillas se prohíben en r2 y estimaciones posteriores.

## Reproducción

Desde la raíz del repositorio, use los scripts congelados copiados en cualquiera de los directorios de ejecución o las fuentes correspondientes en `experiments/cex_dex_mvp/`:

```sh
python3 experiments/cex_dex_mvp/run_realized_flow_pressure_prediction_r2.py --output-root /tmp/flow-pressure-primary
Rscript experiments/cex_dex_mvp/analyze_realized_flow_pressure_prediction.R <run-directory>
python3 experiments/cex_dex_mvp/run_realized_flow_pressure_prediction_r2.py --output-root /tmp/flow-pressure-repeat
Rscript experiments/cex_dex_mvp/analyze_realized_flow_pressure_prediction.R <repeat-run-directory>
```

Los resultados siguen condicionados al simulador sin comisiones, los factores y el orden de eventos congelados, la cohorte elegible tras recuperación y el modelo aditivo especificado. La razón es un resumen determinista de entradas observadas del simulador; no se afirma información independiente ni capacidad predictiva de mercado.
