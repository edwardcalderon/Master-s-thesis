# Resumen de investigación

Este repositorio documenta un micromundo de simulación multi-agente de un mercado cripto
híbrido CEX/DEX simplificado. El CEX aporta un precio de referencia exógeno; el DEX es una
piscina de dos activos con producto constante; agentes heterogéneos siguen reglas simples
de decisión. El estudio pregunta qué patrones emergentes de liquidez, arbitraje,
volatilidad y riesgo pueden generarse. El título, la pregunta, el objetivo general y los
seis objetivos específicos están fijados en el
[marco de investigación aprobado](approved-research-framework.md). Los experimentos
ejecutados analizan la capacidad finita de arbitraje por tick y un retiro de liquidez
prescrito en un modelo sintético sin comisiones. No estiman el comportamiento de mercados
activos, no modelan un libro de órdenes CEX ni estiman la decisión de retirar liquidez de
un proveedor.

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
