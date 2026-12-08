# Explorador de cuadernos

Los cuadernos se numeran según el orden en que debería consultarlos una persona nueva, no según el orden en que se escribieron. Mantén cada uno centrado en una sola pregunta e incluye una breve celda Markdown que describa las entradas, salidas y limitaciones.

El sitio público convierte estas fuentes en un espacio JupyterLite integrado. Python se ejecuta en el navegador de la persona lectora y los cambios se guardan en ese perfil. El espacio Azure JupyterHub es un servicio separado y autenticado para trabajo privado persistente e incluye la cápsula de reproducción completa con hashes. Los cuadernos equivalentes en español están en [`notebooks/es/`](es/README.md):

- [Recorrido por el proyecto](es/00-project-tour.ipynb)
- [Plantilla de reproducibilidad](es/01-reproducibility-template.ipynb)
- [Cuaderno de evidencia](es/02-evidence-notebook.ipynb)

## Orden de cuadernos

- `03-main-thesis-lab.ipynb` — inventario v0.8.14 y resultados principales, ecuaciones del modelo reducido, comprobaciones numéricas y explorador interactivo. Distingue la revisión del manuscrito de la cápsula de código v0.8.12 y explica ambos entornos de ejecución.
- `04-amm-control-stability-baseline.ipynb` — cuaderno de estabilidad en español recibido. Se almacena una vez porque los dos adjuntos eran idénticos byte por byte. Se limpiaron las salidas guardadas; ejecute las celdas para regenerarlas.

Para construir el espacio estático localmente, ejecute `python -m pip install -r infra/jupyterlite/requirements.txt` y luego `pnpm notebook:lite:build`. La compilación adapta las copias generadas del kernelspec portable `python3` al kernel `python` (Pyodide) registrado por JupyterLite y comprueba que la extensión esté incluida; las fuentes versionadas no cambian. El flujo de GitHub Pages lo construye bajo la ruta base del repositorio. JupyterLite instala la versión fijada de `ipywidgets` en Pyodide al ejecutar la sección interactiva; la extensión visual se incluye durante la compilación.

[English version](README.md).
