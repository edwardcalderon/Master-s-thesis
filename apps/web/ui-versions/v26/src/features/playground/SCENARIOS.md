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

### File format and limits

- Schema: `master-s-thesis/playground-scenario`, version 1.
- Model: deterministic browser model 0.3.0; it uses no random seed and has zero swap fees.
- Tracking inputs: CEX log shock −0.20 to +0.20 in 0.01 increments; capacity 0, 0.005, or 0.03; band 0.001 to 0.020 in 0.001 increments; delay 0–5 ticks; horizon 5–40 ticks. The shock is fixed at tick 1 and sustained return requires two in-band ticks.
- Depth inputs: fixed X sale 100–2,000 in 50-unit increments; remaining reserves 0.20–1.00 in 0.05 increments.
- Imports are limited to 32 KB and require matching source/configuration hashes. The file is a parameter snapshot for this browser model, not a thesis confirmation bundle, market-data record, or evidence of an empirical result.
- A source or configuration change invalidates an older export, even when its inputs still fit the controls. Export it again from the checkout whose hashes are recorded in the file.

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

### Formato y límites

- Esquema: `master-s-thesis/playground-scenario`, versión 1.
- Modelo: modelo determinista del navegador 0.3.0; no usa semillas aleatorias y las comisiones de intercambio son cero.
- Entradas de seguimiento: choque logarítmico del CEX entre −0,20 y +0,20, en incrementos de 0,01; capacidad 0, 0,005 o 0,03; banda entre 0,001 y 0,020, en incrementos de 0,001; retraso de 0 a 5 ticks; horizonte de 5 a 40 ticks. El choque se aplica en el tick 1 y el retorno sostenido requiere dos ticks dentro de la banda.
- Entradas de profundidad: venta fija de X entre 100 y 2.000 unidades, en incrementos de 50; reservas restantes entre 0,20 y 1,00, en incrementos de 0,05.
- La importación admite archivos de hasta 32 KB y exige hashes coincidentes del código y la configuración. El archivo guarda parámetros de este modelo web; no es un paquete confirmatorio de la tesis, un registro de datos de mercado ni evidencia de un resultado empírico.
- Un cambio en el código o la configuración invalida una exportación anterior, aunque sus entradas sigan dentro de los rangos admitidos. Exporte de nuevo el escenario desde la copia cuyos hashes quedan registrados en el archivo.
