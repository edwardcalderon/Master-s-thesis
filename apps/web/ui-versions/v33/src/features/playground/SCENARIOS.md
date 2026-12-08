# Browser playground scenarios / Escenarios del simulador web

## English

### Export and restore

1. Open **Model of simulation** and select either the tracking model (E0/E1) or the depth comparison (E2).
2. Set the controls. Use **Copy scenario JSON** to copy the scenario or **Download JSON** to save a file.
3. To restore the settings, select **Import JSON** and choose the saved file. The page validates the schema, model version, model-source hash, configuration hash, and supported input ranges.
4. The page applies only the validated inputs and recomputes the outputs. `reportedResults` in the file is a reference snapshot; imported output values are never trusted as computed results.

### Named saves in this browser

- The **Saved in this browser** panel stores up to eight named scenarios in browser `localStorage`. Each entry records the v1 storage schema, model/configuration hashes, model version, validated inputs, and save time.
- Restoring a slot revalidates its schema and hashes and recalculates the displayed results. Stored `reportedResults` are not used as computed output. A mismatched or malformed store is left untouched and locked against writes; use a compatible project version or the portable JSON controls to recover a scenario.
- Individual slots can be deleted. Browser storage can be cleared by the user or the browser, so download JSON when a scenario must be kept or moved to another device. Private browsing or storage quotas can prevent local saves.

### Reproduce from a source checkout

```sh
pnpm install --frozen-lockfile
pnpm --filter @tesis/web dev
```

Open the local site, go to **Model of simulation**, then import the scenario JSON. To verify the provenance recorded in the file, compare `modelSource.sha256` with `sha256sum apps/web/src/features/playground/model.ts` and `config.sha256` with `sha256sum experiments/cex_dex_mvp/config.json` from the same checkout.

### Reproduce a seeded ABM scenario

1. Open **Model of simulation** and select **ABM · Seeded replay · Model 0.4**.
2. Set the seed (0–999,999,999), CEX shock (−0.10 or +0.10 log units), arbitrage capacity (0%, 0.5%, or 3%), capacity reference (current or initial reserves), and liquidity rule (static or adaptive withdrawal).
3. Use **Copy scenario JSON** or **Download JSON**. The snapshot records those inputs, the current tick, model/configuration versions, and SHA-256 pins for the browser model and ABM configuration. Importing it validates the pins and recomputes the seeded trajectory; it does not import a thesis result or market observation.
4. To reproduce from a checkout, follow the setup commands above, open the local dashboard, select the seeded replay, and import the JSON. Verify `modelSource.sha256` against `sha256sum apps/web/src/features/playground/stochasticModel.ts` and `config.sha256` against `sha256sum experiments/cex_dex_mvp/abm_config.json`.

The model uses a fixed 20-tick horizon. The snapshot stores the playback cursor so the same seeded path can be inspected at the same tick. It does not contain a full result artifact or an inferential estimate.

### File format and limits

- Schema: `master-s-thesis/playground-scenario`, version 1.
- Model: deterministic browser model 0.3.0; it uses no random seed and has zero swap fees.
- Tracking inputs: CEX log shock −0.20 to +0.20 in 0.01 increments; capacity 0, 0.005, or 0.03; band 0.001 to 0.020 in 0.001 increments; delay 0–5 ticks; horizon 5–40 ticks. The shock is fixed at tick 1 and sustained return requires two in-band ticks.
- Depth inputs: fixed X sale 100–2,000 in 50-unit increments; remaining reserves 0.20–1.00 in 0.05 increments.
- Imports are limited to 32 KB and require matching source/configuration hashes. The file is a parameter snapshot for this browser model, not a thesis confirmation bundle, market-data record, or evidence of an empirical result.
- The seeded ABM export uses schema `master-s-thesis/playground-stochastic-scenario` v1, model 0.4.0, the fixed 20-tick horizon, and its seed and current tick. Its accepted inputs are recorded in the snapshot and bounded by the UI controls.

## Español

### Exportar y restaurar

1. Abra **Modelo de simulación** y elija el modelo de seguimiento (E0/E1) o la comparación de profundidad (E2).
2. Configure los controles. Use **Copiar JSON del escenario** para copiar el escenario o **Descargar JSON** para guardar un archivo.
3. Para restaurar la configuración, seleccione **Importar JSON** y elija el archivo guardado. La página valida el esquema, la versión del modelo, el hash del código del modelo, el hash de configuración y los rangos de entrada admitidos.
4. La página aplica únicamente las entradas validadas y recalcula los resultados. `reportedResults` es una referencia guardada; la importación nunca confía en esos valores como resultados calculados.

### Guardados con nombre en este navegador

- El panel **Guardados en este navegador** almacena hasta ocho escenarios con nombre en `localStorage`. Cada entrada registra el esquema de almacenamiento v1, los hashes del modelo y la configuración, la versión del modelo, las entradas validadas y la fecha de guardado.
- Al restaurar una entrada se validan el esquema y los hashes y se recalculan los resultados mostrados. `reportedResults` no se usa como salida calculada. Si el almacén no coincide o está dañado, se conserva sin cambios y se bloquean las escrituras; use una versión compatible del proyecto o los controles JSON portátiles para recuperar un escenario.
- Es posible eliminar entradas individuales. El usuario o el navegador pueden borrar el almacenamiento; descargue el JSON para conservar un escenario o trasladarlo a otro dispositivo. La navegación privada o la cuota disponible pueden impedir el guardado local.

### Reproducir desde una copia del código fuente

```sh
pnpm install --frozen-lockfile
pnpm --filter @tesis/web dev
```

Abra el sitio local, vaya a **Modelo de simulación** e importe el JSON. Para verificar la procedencia registrada, compare `modelSource.sha256` con `sha256sum apps/web/src/features/playground/model.ts` y `config.sha256` con `sha256sum experiments/cex_dex_mvp/config.json` en la misma copia del repositorio.

### Reproducir un escenario ABM con semilla

1. Abra **Modelo de simulación** y seleccione **ABM · reproducción con semilla · modelo 0.4**.
2. Configure la semilla (0–999.999.999), el choque CEX (−0,10 o +0,10 unidades logarítmicas), la capacidad de arbitraje (0 %, 0,5 % o 3 %), la referencia de capacidad (reservas actuales o iniciales) y la regla de liquidez (estática o retiro adaptativo).
3. Use **Copiar JSON del escenario** o **Descargar JSON**. La instantánea registra esas entradas, el tick actual, las versiones del modelo y de la configuración y los hashes SHA-256 del modelo web y de la configuración ABM. Al importarla se validan los hashes y se recalcula la trayectoria con semilla; no se importa un resultado de la tesis ni una observación de mercado.
4. Para reproducir desde una copia del código, siga los comandos de instalación anteriores, abra el panel local, seleccione la reproducción con semilla e importe el JSON. Verifique `modelSource.sha256` con `sha256sum apps/web/src/features/playground/stochasticModel.ts` y `config.sha256` con `sha256sum experiments/cex_dex_mvp/abm_config.json`.

El modelo usa un horizonte fijo de 20 ticks. La instantánea conserva la posición de reproducción para inspeccionar la misma trayectoria con semilla en el mismo tick. No contiene un artefacto completo de resultados ni una estimación inferencial.

### Formato y límites

- Esquema: `master-s-thesis/playground-scenario`, versión 1.
- Modelo: modelo determinista del navegador 0.3.0; no usa semillas aleatorias y las comisiones de intercambio son cero.
- Entradas de seguimiento: choque logarítmico del CEX entre −0,20 y +0,20, en incrementos de 0,01; capacidad 0, 0,005 o 0,03; banda entre 0,001 y 0,020, en incrementos de 0,001; retraso de 0 a 5 ticks; horizonte de 5 a 40 ticks. El choque se aplica en el tick 1 y el retorno sostenido requiere dos ticks dentro de la banda.
- Entradas de profundidad: venta fija de X entre 100 y 2.000 unidades, en incrementos de 50; reservas restantes entre 0,20 y 1,00, en incrementos de 0,05.
- La importación admite archivos de hasta 32 KB y exige hashes coincidentes del código y la configuración. El archivo guarda parámetros de este modelo web; no es un paquete confirmatorio de la tesis, un registro de datos de mercado ni evidencia de un resultado empírico.
- La exportación ABM con semilla usa el esquema `master-s-thesis/playground-stochastic-scenario` v1, el modelo 0.4.0, el horizonte fijo de 20 ticks, la semilla y el tick actual. La instantánea registra las entradas admitidas y acotadas por los controles del sitio.
