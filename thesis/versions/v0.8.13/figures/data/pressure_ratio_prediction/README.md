# Recovery-state pressure-ratio prediction check / Comprobación predictiva de la razón de presión

## English

This frozen, synthetic check evaluates whether the fixed recovery-state ratio feature improves five-tick departure prediction over an additive logistic model of the raw state and configured order variables. The ratio is a deterministic transformation of those inputs, so this is a model-class comparison, not a test of additional information or a market threshold.

- Protocol: `PRESSURE_RATIO_PREDICTION_PROTOCOL_0.8.8-r2.md`.
- Model-fitting stage: 42,500 paths, 425 cells, seeds 70000–70099; 35,065 eligible cases.
- Confirmation stage: 45,300 paths, 151 held-out factor cells, seeds 70100–70399; 38,502 eligible cases across 300 seed clusters.
- Five-tick recovery coverage: 85.0% of assigned confirmation paths; 27.7–100% by held-out cell.
- Paired log-loss difference (ratio augmented minus raw): +0.000169; 95% seed-cluster interval [−0.000321, +0.000618].
- Paired Brier difference: +0.000261; 95% seed-cluster interval [+0.000127, +0.000401].
- Decision: the ratio did not meet the prespecified log-loss improvement criterion; the Brier score was worse.

The proposed draft allocation 60000–60399 was excluded in full after a single implementation smoke check touched seed 60100 before the protocol was frozen. No path from that range enters the analysis. The final protocol uses fresh, disjoint seeds 70000–70399.

`prediction_cases.csv.gz` retains every assigned path. Other CSV files provide held-out predictions, cell and seed summaries, and fitted coefficients. `run_manifest.json`, `frozen_protocol_manifest.json`, and `analysis_manifest.txt` preserve inputs, source hashes and runtime information. `reproducibility_check.json` records that seven numeric outputs matched byte for byte in a full second run.

The evidence remains conditional on the specified zero-fee simulator and recovery cohort. It is not market validation or an operational recommendation. The broader follow-up still needs flow-strength and withdrawal-threshold sweeps, a clean anonymous end-to-end reproduction package, and external data with resolved rights.

## Español

Esta comprobación sintética y congelada evalúa si una característica fija de razón en el estado de recuperación mejora la predicción de salidas a cinco ticks frente a un modelo logístico aditivo de variables originales del estado y de las órdenes configuradas. La razón es una transformación determinista de esas entradas; por eso, la comparación distingue clases de modelos, no información adicional ni un umbral de mercado.

- Protocolo: `PRESSURE_RATIO_PREDICTION_PROTOCOL_0.8.8-r2.md`.
- Ajuste: 42.500 trayectorias, 425 celdas y semillas 70000–70099; 35.065 casos elegibles.
- Confirmación: 45.300 trayectorias, 151 celdas factoriales reservadas y semillas 70100–70399; 38.502 casos elegibles en 300 grupos de semilla.
- Cobertura de recuperación a cinco ticks: 85,0 % de las trayectorias de confirmación asignadas; entre 27,7 % y 100 % por celda reservada.
- Diferencia pareada de log loss (razón añadida menos variables originales): +0,000169; intervalo del 95 % agrupado por semilla [−0,000321, +0,000618].
- Diferencia pareada de Brier: +0,000261; intervalo del 95 % agrupado por semilla [+0,000127, +0,000401].
- Decisión: la razón no cumplió el criterio preespecificado de mejora del log loss; la puntuación de Brier fue peor.

Se excluyó por completo la asignación preliminar de semillas 60000–60399 después de que una sola comprobación de implementación usara la semilla 60100 antes de congelar el protocolo. Ninguna trayectoria de ese rango se incluye en el análisis. El protocolo final usa semillas nuevas y disjuntas 70000–70399.

`prediction_cases.csv.gz` conserva todas las trayectorias asignadas. Los demás CSV contienen predicciones reservadas, resúmenes por celda y semilla, y coeficientes ajustados. `run_manifest.json`, `frozen_protocol_manifest.json` y `analysis_manifest.txt` conservan entradas, hashes del código e información del entorno. `reproducibility_check.json` registra que siete productos numéricos coincidieron byte a byte en una segunda corrida completa.

La evidencia sigue condicionada al simulador especificado sin comisiones y a la cohorte recuperada. No constituye validación de mercado ni recomendación operativa. El seguimiento amplio aún requiere variar la intensidad del flujo y el umbral de retiro, reproducir el paquete anónimo de extremo a extremo y obtener datos externos con derechos resueltos.
