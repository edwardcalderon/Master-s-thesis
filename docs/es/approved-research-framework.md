# Marco de investigación aprobado

El título, la pregunta de investigación, el objetivo general y los seis objetivos específicos siguientes provienen de la propuesta de tesis presentada el 22 de julio de 2026 (*Propuesta de Trabajo Final de Maestría*, Universidad Nacional de Colombia, Facultad de Minas, Maestría en Ingeniería – Ingeniería de Sistemas e Informática, modalidad de profundización). Son el único marco de investigación aprobado de este proyecto y no pueden modificarse mediante una edición del manuscrito, del sitio web o de las herramientas. El texto en español es el que rige; el texto en inglés es su traducción. Las dos ediciones del manuscrito, el resumen, la notación y el sitio público llevan esta redacción sin cambios.

| Elemento | Valor |
| --- | --- |
| Autor | Edward Calderón Aristizábal |
| Director | Juan David Ospina Arango |
| Codirector | John R. Ballesteros Parra |
| Programa | Maestría en Ingeniería – Ingeniería de Sistemas e Informática (profundización) |

## Título

- **ES (rige):** Micromundo de simulación multi-agente para el análisis de dinámicas emergentes de liquidez, arbitraje y riesgo en mercados cripto híbridos CEX/DEX
- **EN:** Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets

## Pregunta de investigación

- **ES (rige):** ¿Qué patrones emergentes de liquidez, arbitraje, volatilidad y riesgo pueden generarse en un micromundo computacional de mercado cripto híbrido CEX/DEX cuando agentes heterogéneos interactúan mediante reglas simples de decisión?
- **EN:** What emergent patterns of liquidity, arbitrage, volatility and risk can be generated in a computational microworld of a hybrid CEX/DEX crypto market when heterogeneous agents interact through simple decision rules?

## Objetivo general

- **ES (rige):** Diseñar, implementar y analizar un micromundo de simulación multi-agente que permita estudiar dinámicas emergentes de liquidez, arbitraje, volatilidad y riesgo en un mercado cripto híbrido CEX/DEX simplificado.
- **EN:** To design, implement and analyze a multi-agent simulation microworld that makes it possible to study emergent dynamics of liquidity, arbitrage, volatility and risk in a simplified hybrid CEX/DEX crypto market.

## Objetivos específicos

| ID | Español (rige) | Inglés (traducción) |
| --- | --- | --- |
| OE1 | Caracterizar, a partir del estado del arte, los mecanismos mínimos de un mercado híbrido compuesto por un precio de referencia centralizado, un AMM de producto constante y agentes heterogéneos. | To characterize, from the state of the art, the minimal mechanisms of a hybrid market composed of a centralized reference price, a constant-product AMM and heterogeneous agents. |
| OE2 | Formalizar el micromundo mediante estados, parámetros, reglas de decisión y mecanismos de interacción documentados con el protocolo ODD. | To formalize the microworld through states, parameters, decision rules and interaction mechanisms documented with the ODD protocol. |
| OE3 | Implementar cuatro tipos mínimos de agentes: trader de ruido, seguidor de tendencia, arbitrajista CEX/DEX y proveedor de liquidez con regla adaptativa simple. | To implement four minimal agent types: a noise trader, a trend follower, a CEX/DEX arbitrageur and a liquidity provider with a simple adaptive rule. |
| OE4 | Diseñar y ejecutar escenarios controlados de línea base, shock de precio, retiro de liquidez y cascada de ventas. | To design and run controlled scenarios: a baseline, a price shock, a liquidity withdrawal and a sales cascade. |
| OE5 | Evaluar la robustez del modelo mediante repeticiones Monte Carlo, análisis de sensibilidad y contraste con hechos estilizados seleccionados. | To evaluate the robustness of the model through Monte Carlo repetitions, sensitivity analysis and comparison with selected stylized facts. |
| OE6 | Producir notebooks y guías reproducibles que permitan utilizar el micromundo con fines académicos y pedagógicos. | To produce reproducible notebooks and guides that make it possible to use the microworld for academic and pedagogical purposes. |

## Alcance fijado por la propuesta

- **Escenarios:** E0 línea base, E1 choque de precio del CEX, E2 retiro de liquidez y E3 cascada simple de ventas.
- **Dimensiones de métricas:** convergencia, volatilidad, liquidez, ejecución, riesgo y robustez.
- **Alcance mínimo viable:** al menos 30 repeticiones por configuración principal, análisis de sensibilidad sobre al menos cinco parámetros, validación con hechos estilizados seleccionados, documentación ODD y un repositorio reproducible.
- **Fuera de alcance:** predicción o rentabilidad de Bitcoin, dinero real o bolsas en vivo, un libro de órdenes de alta fidelidad, consenso o mempool, MEV avanzado, préstamos, puentes y regulación, y aprendizaje profundo, aprendizaje por refuerzo o Big Data como componentes centrales.

## Dónde se hace cumplir la redacción

| Superficie | Mecanismo |
| --- | --- |
| `thesis/research-control.json` | Registro de solo adición. El registro `RC-2026-12-21-approved-proposal` guarda el título, la pregunta, el objetivo general, OE1–OE6 y las Proposiciones 1 y 2 en ambos idiomas. |
| `thesis/question-control.json` | Registro de solo adición de la pregunta de investigación, con marcas de bloqueo en `chapters/01-introduction.tex` y en su contraparte en español. |
| `thesis/chapters/01-introduction.tex` y `thesis/es/chapters/01-introduction.tex` | Bloques marcados `RESEARCH_LOCK` y `QUESTION_LOCK` que la guarda compara carácter por carácter con los registros. |
| Sitio público | `pnpm language:check` compara la pregunta del sitio con la fuente del manuscrito. |
| Integración continua | La guarda de la pregunta y `scripts/check-research-control.mjs` se ejecutan en los pull requests que tocan las fuentes protegidas o los registros y rechazan decisiones editadas o eliminadas. |

## Cambio del marco

El título, la pregunta, el objetivo general y los objetivos no pueden cambiar con una edición del repositorio por sí sola. Un cambio exige autorización escrita previa de los directores, del comité asesor o de la Facultad, y solo entonces el procedimiento de aprobación de [Control de cambios de investigación](research-change-control.md). La aprobación en el repositorio deja constancia del flujo del repositorio; nunca reemplaza la aprobación institucional.

## Análisis de apoyo

Las Proposiciones 1 y 2 y los análisis ejecutados de barrido de capacidad, retiro y mapas reducidos son resultados de apoyo dentro del marco aprobado. Cubren parte de E1 y E2 y parte de las dimensiones de convergencia, liquidez, riesgo y robustez. El manuscrito indica con claridad qué escenarios, métricas y objetivos cubren los experimentos ejecutados y cuáles no.

[English](../approved-research-framework.md)
