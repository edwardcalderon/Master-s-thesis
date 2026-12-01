# Datos para reproducir una trayectoria de confirmación

Este directorio contiene un fixture determinista, a nivel de caso, para reproducir una trayectoria en el sitio de la tesis.

## Procedencia

- Protocolo: `flow-withdrawal-sensitivity-0.8.9-r3`; modelo: `0.4.0`.
- Caso de confirmación: semilla `84100`, escenario `p0.35_lpwithdraw_0.01_d0.5_c0.005_s-0.015_panic1`.
- El fixture incluye el estado inicial y los 20 ticks registrados, con el precio de referencia CEX, el precio de la piscina, las reservas, los eventos y órdenes, y el error de seguimiento con signo.
- Las exportaciones aceptadas originales guardan hitos de eventos y resúmenes por trayectoria, no cada tick. El exportador vuelve a ejecutar determinísticamente este caso fijo y compara todos los hitos exportados y todos los campos del resumen con las exportaciones de confirmación primaria y repetida.
- El manifiesto registra hashes de fuentes, entradas, exportaciones aceptadas y fixture, además de los identificadores de ambas corridas.

El caso se seleccionó después de inspeccionar las salidas congeladas de confirmación porque su secuencia incluye un choque CEX, órdenes estocásticas y de tendencia, una orden de pánico, un retiro único, arbitraje acotado, retorno sostenido y una salida posterior. Es un ejemplo didáctico seleccionado, no una trayectoria representativa ni una muestra inferencial. No establece un resultado de mercado.

## Reproducir y verificar

Desde la raíz del repositorio, con Python 3.10 o posterior:

```sh
python3 experiments/cex_dex_mvp/export_representative_web_replay.py
python3 experiments/cex_dex_mvp/export_representative_web_replay.py --check
```

El primer comando regenera el fixture JSON y el manifiesto. El segundo regenera los datos en memoria, comprueba los hitos y resúmenes aceptados de las corridas primaria y repetida, y exige que el fixture y el manifiesto coincidan byte por byte.

## Ejemplo pareado de H2

`paired_h2_withdrawal.json` contiene cuatro trayectorias confirmatorias de 21 estados con semilla `84100`: pares emparejados de liquidez estática y retiro único a profundidades 0,5 y 1,0. Dentro de cada par, las trayectorias comparten el choque CEX, la capacidad de arbitraje, la regla de pánico, el horizonte y el calendario generado de órdenes de ruido; solo cambia la política prescrita del proveedor de liquidez. El ejemplo de profundidad 0,5 muestra diferencias en los eventos posteriores. A profundidad 1,0, las trayectorias seleccionadas tienen el mismo error absoluto máximo y ninguna vuelve a salir de la banda en los cinco ticks siguientes. Los pares se seleccionaron después de inspeccionar las salidas congeladas. Ilustran trayectorias individuales, no efectos promedio ni resultados causales; las conclusiones de H2 provienen del análisis factorial.

El exportador compara las cuatro trayectorias con las exportaciones confirmatorias primaria y repetida, verifica los factores emparejados y la semilla común dentro de cada profundidad, y contrasta los hitos y resúmenes. El sitio permite cambiar la profundidad y la política. Desde la raíz del repositorio:

```sh
python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py
python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py --check
```

El par tiene un manifiesto y un hash independientes. El selector, el pie de evento, el gráfico y la tabla de estados siguen la trayectoria elegida.

## Ejemplo pareado de capacidad para H1

`paired_h1_capacity.json` contiene dos trayectorias confirmatorias emparejadas de 21 estados y profundidad 0,5: capacidad de 0,5 % y 3 %. Ambas usan la semilla `5101`, el mismo calendario de ruido generado, choque, escala de órdenes, regla de pánico y demás factores congelados; solo cambia la capacidad de arbitraje. La semilla y la primera celda factorial se fijaron mediante una regla previa a la presentación, no inspeccionando los resultados de las trayectorias. El exportador contrasta cada trayectoria regenerada con su resumen aceptado por trayectoria y verifica que las exportaciones numéricas aceptadas de la corrida primaria y la repetición consten como idénticas byte a byte. La interfaz identifica el par como ilustrativo; la inferencia de H1 proviene del análisis factorial a nivel de semilla, no de estas dos trayectorias.

El manifiesto registra los hashes exactos de las fuentes archivadas de ABM, confirmación y análisis usadas para regenerar el factorial congelado, además de los hashes de entradas y exportación aceptada. Esto importa porque las copias actuales de esos archivos fuente han cambiado desde entonces; el exportador carga las versiones archivadas cuyos hashes coinciden con el manifiesto de la corrida congelada. Desde la raíz del repositorio:

```sh
python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py
python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py --check
```

El segundo comando regenera ambas trayectorias, las contrasta con los resultados aceptados y exige que el fixture y el manifiesto coincidan byte por byte con los archivos versionados.

## English description

Consulte [`README.md`](README.md) para la descripción en inglés.
