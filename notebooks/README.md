# Notebook explorer

Notebooks are numbered by the order a new reader should encounter them, not by the order they were authored. Keep each one focused on a single question and include a short markdown cell describing inputs, outputs, and limitations.

The public site builds these sources into an embedded JupyterLite playground. Python runs in the reader's browser; edits are stored in that browser profile. The Azure JupyterHub workspace is a separate, authenticated service for persistent private work and includes the full hash-pinned reproduction capsule.

## Notebook order

- `00-project-tour.ipynb` — project orientation.
- `01-reproducibility-template.ipynb` — a starter template for local analyses.
- `02-evidence-notebook.ipynb` — reserved evidence template.
- `03-main-thesis-lab.ipynb` — v0.8.14 experiment inventory and headline findings, reduced-model equations, calculation checks, and an interactive response explorer. It distinguishes the manuscript revision from the v0.8.12 reproduction capsule and explains the two execution environments.
- `04-amm-control-stability-baseline.ipynb` — the supplied Spanish stability notebook, stored once because the two attachments were byte-identical. Saved outputs were cleared; rerun cells to regenerate them.

Build the static playground locally with `python -m pip install -r infra/jupyterlite/requirements.txt` followed by `pnpm notebook:lite:build`. The build adapts generated notebook copies from the portable `python3` kernelspec to JupyterLite's registered `python` (Pyodide) kernel and checks the packaged extension; checked-in sources remain unchanged. The GitHub Pages workflow builds under the repository's Pages base path. JupyterLite installs the pinned `ipywidgets` package in Pyodide when the interactive section is run; its frontend extension is bundled at build time.

---

[Español](README.es.md)
