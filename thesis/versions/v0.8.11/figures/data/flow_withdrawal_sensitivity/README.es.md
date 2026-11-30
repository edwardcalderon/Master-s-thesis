# Barrido de flujo estocástico y umbral de retiro (0.8.9-r3)

Este paquete conserva el experimento sintético de 432 celdas informado en la versión v0.8.9 del manuscrito. Varía la probabilidad de actividad del agente de ruido, el umbral de un retiro único del proveedor de liquidez, la profundidad de la piscina, la capacidad de arbitraje, la magnitud del choque y la disponibilidad de la orden de pánico. No contiene observaciones de mercado ni valida un umbral para mercados reales.

## Datos aceptados y reproducción

- `development_path_summaries.csv.gz`: 43.200 trayectorias de desarrollo; se excluyen de los resúmenes de confirmación.
- `development_event_landmarks.csv.gz`: instantáneas registradas de eventos de esas trayectorias de desarrollo excluidas.
- `confirmation_path_summaries.csv.gz`: las 129.600 trayectorias de confirmación.
- `confirmation_event_landmarks.csv.gz`: instantáneas de eventos de confirmación, con flujo neto realizado y estado/capacidad previos al arbitraje.
- `confirmation_cell_summaries.csv`: las 432 celdas, cada una con 300 semillas de confirmación, incluida la cobertura de retorno y seguimiento de cinco ticks.
- `confirmation_paired_contrasts.csv`: los 2.448 contrastes pareados predefinidos, agrupados por semilla, con intervalos t descriptivos del 95 % sin ajuste.
- `repeat_confirmation_*.csv[.gz]`: repetición separada de las 300 semillas de confirmación. Los cuatro archivos numéricos coinciden byte a byte con la corrida principal.
- `factor_marginal_descriptives.csv`: diferencias con ponderación igual por contexto y sus rangos mínimo–máximo entre celdas pareadas. Estos rangos describen variación entre contextos; no son intervalos de confianza.
- `protocol_0.8.9-r3.md`, `configuration_0.8.9-r3.json` y `frozen_manifest_0.8.9-r3.json`: diseño congelado y hashes de las fuentes.
- `primary_run_manifest.json`, `repeat_run_manifest.json` y `reproducibility_check_0.8.9-r3.json`: metadatos de ejecución, hashes y comparación exacta entre corridas.
- `run_flow_withdrawal_sensitivity.py`, junto con `abm.py`, `confirm.py`, `run.py` y `abm_config.json`: modelo ejecutable y runner de la corrida congelada.
- `summarize_flow_withdrawal_sensitivity.py`: script para la tabla descriptiva con ponderación igual por contexto.
- `excluded_r2_attempt_record.json` y los archivos con prefijo `excluded_`: registro de una corrida r2 completada pero no aceptada. Se excluyen las semillas 83000–83399 porque falló la exportación final de contrastes. También se excluye la corrida r1 anterior, que usó 80000–80399.
- `package_manifest.json`: SHA-256 y tamaño de cada archivo restante en este directorio.

Los resultados principales están condicionados a un modelo de agentes sin comisiones y con 20 ticks discretos. La salida incondicional durante cinco ticks se informa por trayectoria asignada; debe leerse junto con la tasa de retorno sostenido y la cobertura de seguimiento de cinco ticks. Una trayectoria que nunca retorna no entra al denominador condicional de seguimiento. El protocolo es sintético: no estima efectos causales de mercado, desempeño operativo ni un umbral de retiro universalmente adecuado.
