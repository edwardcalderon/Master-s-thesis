# Resumen de investigación

Este repositorio documenta un estudio acotado CEX/DEX en un modelo sintético sin
comisiones. El CEX aporta un precio de referencia exógeno; el DEX es una piscina de dos
activos con producto constante. El análisis compara la capacidad finita de arbitraje por
tick y un retiro de liquidez prescrito, y sus efectos sobre el error de seguimiento y su
persistencia después de volver a una banda de tolerancia. No estima el comportamiento de
mercados activos, no modela un libro de órdenes CEX ni estima la decisión de retirar
liquidez de un proveedor.

El estado vigente del manuscrito registra 13.500 trayectorias principales pareadas y
172.800 trayectorias de confirmación con semillas nuevas en 576 celdas. Son trayectorias
de simulación, no observaciones independientes de mercado. Una comparación predictiva
reservada no cumple el criterio preespecificado de mejora del log loss. Siguen pendientes
la evaluación externa, los derechos de datos CEX, la reproducción completa H3 y varias
comprobaciones de accesibilidad e implementación.

Consulta el [estado actual de la tesis](../../thesis/README.es.md) para ver la evidencia,
el alcance, las limitaciones y el estado de las fuentes. El [proceso de liberación](release-process.md)
describe las versiones separadas del manuscrito y de la interfaz editorial y sus controles.

La aplicación pública está disponible en inglés y español, y cada liberación final del
manuscrito incluye ambas ediciones. Consulta la [política de idiomas](language-policy.md),
las [instrucciones para compilar ambos PDF](reproducibility.md) y el
[MVP determinista CEX/DEX](../../experiments/cex_dex_mvp/README.md).

---

[English](../index.md)
