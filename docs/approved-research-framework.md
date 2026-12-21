# Approved research framework

The title, research question, general objective and six specific objectives below come from the thesis proposal presented on 22 July 2026 (*Propuesta de Trabajo Final de Maestría*, Universidad Nacional de Colombia, Facultad de Minas, Maestría en Ingeniería – Ingeniería de Sistemas e Informática, profundización modality). They are the only approved research framework of this project and they cannot be changed by a manuscript, web or tooling edit. The Spanish wording controls; the English wording is its translation. Both manuscript editions, the abstract, the notation and the public site carry this wording unchanged.

| Item | Value |
| --- | --- |
| Author | Edward Calderón Aristizábal |
| Director | Juan David Ospina Arango |
| Co-director | John R. Ballesteros Parra |
| Program | Maestría en Ingeniería – Ingeniería de Sistemas e Informática (profundización) |

## Title

- **ES (controls):** Micromundo de simulación multi-agente para el análisis de dinámicas emergentes de liquidez, arbitraje y riesgo en mercados cripto híbridos CEX/DEX
- **EN:** Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets

## Research question

- **ES (controls):** ¿Qué patrones emergentes de liquidez, arbitraje, volatilidad y riesgo pueden generarse en un micromundo computacional de mercado cripto híbrido CEX/DEX cuando agentes heterogéneos interactúan mediante reglas simples de decisión?
- **EN:** What emergent patterns of liquidity, arbitrage, volatility and risk can be generated in a computational microworld of a hybrid CEX/DEX crypto market when heterogeneous agents interact through simple decision rules?

## General objective

- **ES (controls):** Diseñar, implementar y analizar un micromundo de simulación multi-agente que permita estudiar dinámicas emergentes de liquidez, arbitraje, volatilidad y riesgo en un mercado cripto híbrido CEX/DEX simplificado.
- **EN:** To design, implement and analyze a multi-agent simulation microworld that makes it possible to study emergent dynamics of liquidity, arbitrage, volatility and risk in a simplified hybrid CEX/DEX crypto market.

## Specific objectives

| ID | Spanish (controls) | English (translation) |
| --- | --- | --- |
| OE1 | Caracterizar, a partir del estado del arte, los mecanismos mínimos de un mercado híbrido compuesto por un precio de referencia centralizado, un AMM de producto constante y agentes heterogéneos. | To characterize, from the state of the art, the minimal mechanisms of a hybrid market composed of a centralized reference price, a constant-product AMM and heterogeneous agents. |
| OE2 | Formalizar el micromundo mediante estados, parámetros, reglas de decisión y mecanismos de interacción documentados con el protocolo ODD. | To formalize the microworld through states, parameters, decision rules and interaction mechanisms documented with the ODD protocol. |
| OE3 | Implementar cuatro tipos mínimos de agentes: trader de ruido, seguidor de tendencia, arbitrajista CEX/DEX y proveedor de liquidez con regla adaptativa simple. | To implement four minimal agent types: a noise trader, a trend follower, a CEX/DEX arbitrageur and a liquidity provider with a simple adaptive rule. |
| OE4 | Diseñar y ejecutar escenarios controlados de línea base, shock de precio, retiro de liquidez y cascada de ventas. | To design and run controlled scenarios: a baseline, a price shock, a liquidity withdrawal and a sales cascade. |
| OE5 | Evaluar la robustez del modelo mediante repeticiones Monte Carlo, análisis de sensibilidad y contraste con hechos estilizados seleccionados. | To evaluate the robustness of the model through Monte Carlo repetitions, sensitivity analysis and comparison with selected stylized facts. |
| OE6 | Producir notebooks y guías reproducibles que permitan utilizar el micromundo con fines académicos y pedagógicos. | To produce reproducible notebooks and guides that make it possible to use the microworld for academic and pedagogical purposes. |

## Scope fixed by the proposal

- **Scenarios:** E0 baseline, E1 CEX price shock, E2 liquidity withdrawal and E3 simple sales cascade.
- **Metric dimensions:** convergence, volatility, liquidity, execution, risk and robustness.
- **Minimum viable scope:** at least 30 repetitions per main configuration, sensitivity analysis on at least five parameters, validation against selected stylized facts, ODD documentation and a reproducible repository.
- **Out of scope:** prediction or profitability of Bitcoin, real money or live exchanges, a high-fidelity order book, consensus or mempool, advanced MEV, lending, bridges and regulation, and deep learning, reinforcement learning or Big Data as central components.

## Where the wording is enforced

| Surface | Mechanism |
| --- | --- |
| `thesis/research-control.json` | Append-only ledger. Record `RC-2026-12-21-approved-proposal` stores the title, question, general objective, OE1–OE6 and Propositions 1 and 2 in both languages. |
| `thesis/question-control.json` | Append-only ledger of the research question, with lock markers in `chapters/01-introduction.tex` and its Spanish counterpart. |
| `thesis/chapters/01-introduction.tex` and `thesis/es/chapters/01-introduction.tex` | Marked `RESEARCH_LOCK` and `QUESTION_LOCK` blocks that the guard compares character by character with the ledgers. |
| Public site | `pnpm language:check` compares the question on the site with the manuscript source. |
| Continuous integration | The question guard and `scripts/check-research-control.mjs` run on pull requests that touch the protected sources or ledgers and reject edited or deleted decisions. |

## Changing the framework

The title, question, general objective and objectives cannot change through a repository edit alone. A change requires prior written authorization from the thesis directors, the advisory committee or the Faculty, and only then the approval procedure in [Research change control](research-change-control.md). Repository approval records the repository workflow; it never replaces institutional approval.

## Supporting analyses

Propositions 1 and 2 and the executed capacity-sweep, withdrawal and reduced-map analyses are supporting results inside the approved framework. They cover part of E1 and E2 and part of the convergence, liquidity, risk and robustness dimensions. The manuscript states plainly which scenarios, metrics and objectives the executed experiments cover and which they do not.

[Español](es/approved-research-framework.md)
