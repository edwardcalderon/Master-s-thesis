#!/usr/bin/env python3
"""Align the public JupyterLite notebook copies with its Pyodide kernel."""

import json
import sys
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 2:
        raise SystemExit("usage: prepare-jupyterlite-notebooks.py <jupyterlite-output>")

    output_dir = Path(sys.argv[1])
    files_dir = output_dir / "files"
    config_path = output_dir / "jupyter-lite.json"
    pyodide_extension = output_dir / "extensions" / "@jupyterlite" / "pyodide-kernel-extension" / "package.json"

    if not files_dir.is_dir():
        raise SystemExit(f"JupyterLite content directory is missing: {files_dir}")
    if not config_path.is_file():
        raise SystemExit(f"JupyterLite configuration is missing: {config_path}")
    if not pyodide_extension.is_file():
        raise SystemExit(f"Pyodide kernel extension is missing: {pyodide_extension}")

    config = json.loads(config_path.read_text(encoding="utf-8"))
    config_data = config.get("jupyter-config-data", {})
    extensions = config_data.get("federated_extensions", [])
    extension_names = {extension.get("name") for extension in extensions}
    if "@jupyterlite/pyodide-kernel-extension" not in extension_names:
        raise SystemExit("Pyodide kernel extension is not registered in jupyter-lite.json")
    if config_data.get("defaultKernelName") != "python":
        raise SystemExit("JupyterLite default kernel is not the Pyodide 'python' kernel")

    notebooks = sorted(files_dir.rglob("*.ipynb"))
    if not notebooks:
        raise SystemExit(f"No notebooks found under {files_dir}")

    updated = 0
    for notebook_path in notebooks:
        notebook = json.loads(notebook_path.read_text(encoding="utf-8"))
        kernelspec = notebook.get("metadata", {}).get("kernelspec", {})
        if kernelspec.get("language") != "python":
            continue
        kernelspec["name"] = "python"
        kernelspec["display_name"] = "Python (Pyodide)"
        notebook["metadata"]["kernelspec"] = kernelspec
        notebook_path.write_text(
            json.dumps(notebook, ensure_ascii=False, indent=1) + "\n",
            encoding="utf-8",
        )
        updated += 1

    required = {
        "03-main-thesis-lab.ipynb",
        "04-amm-control-stability-baseline.ipynb",
    }
    paths = {path.name: path for path in notebooks}
    for filename in sorted(required):
        notebook_path = paths.get(filename)
        if notebook_path is None:
            raise SystemExit(f"Required notebook is missing from JupyterLite output: {filename}")
        notebook = json.loads(notebook_path.read_text(encoding="utf-8"))
        kernelspec = notebook.get("metadata", {}).get("kernelspec", {})
        if kernelspec.get("name") != "python" or kernelspec.get("display_name") != "Python (Pyodide)":
            raise SystemExit(f"Notebook kernel was not prepared for JupyterLite: {filename}")

    print(f"Prepared {updated} notebook(s) for the JupyterLite Pyodide kernel")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
