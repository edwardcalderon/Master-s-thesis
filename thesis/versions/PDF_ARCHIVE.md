# Historical manuscript PDFs / Archivo de PDF históricos

This archive preserves a bilingual PDF pair for each of the five latest source snapshots currently recorded here. The sources and PDFs are version-matched: each file was built from the `main.tex`, chapter files, bibliography, figures, and data in the same version directory. These are historical snapshots, not claims that each version is the currently approved manuscript.

Este archivo conserva una pareja de PDF bilingües para cada una de las cinco instantáneas de fuentes más recientes registradas aquí. Las fuentes y los PDF corresponden a la misma revisión: cada archivo se compiló a partir de `main.tex`, los capítulos, la bibliografía, las figuras y los datos de su propio directorio de versión. Son instantáneas históricas; no se afirma que cada revisión sea la versión actualmente aprobada del manuscrito.

## Archived revisions / Revisiones archivadas

| Revision / Revisión | Source snapshot / Instantánea de fuentes | English PDF / PDF en inglés | Pages / Páginas | SHA-256 | PDF en español / Spanish PDF | Pages / Páginas | SHA-256 |
|---|---|---|---:|---|---|---:|---|
| v0.8.8 | [`v0.8.8/`](v0.8.8/) | [`main.pdf`](v0.8.8/main.pdf) | 69 | `5e41e196e72623c7d99f64a696f9d62405c5a853236d90bc4d38a336d7a2ae77` | [`es/main.pdf`](v0.8.8/es/main.pdf) | 71 | `e3b1be9ef3741060ca579f3463c434486306c69a4e248395ffff18842e43114d` |
| v0.8.9 | [`v0.8.9/`](v0.8.9/) | [`main.pdf`](v0.8.9/main.pdf) | 72 | `bbcc3f6f3d56f0f6da68c9434ae2dd5a33a9060641a580d01d43b4101d87d361` | [`es/main.pdf`](v0.8.9/es/main.pdf) | 75 | `c479c8dcf86e06b7ca35fc73d75d4a5a13040a19b8a8babd5dfd5c863881c87a` |
| v0.8.10 | [`v0.8.10/`](v0.8.10/) | [`main.pdf`](v0.8.10/main.pdf) | 74 | `fa81eb509b40c6a7a1695e113a458c81bfef79b0437341981d91d0bf9e42e6e3` | [`es/main.pdf`](v0.8.10/es/main.pdf) | 77 | `27f1b5799f77ff6af7b24663d8f276987e42092326744b9b4f127d362cc8d423` |
| v0.8.11 | [`v0.8.11/`](v0.8.11/) | [`main.pdf`](v0.8.11/main.pdf) | 74 | `dce8127631a58d2441d12136db79d4cbf3b2ec4e09cc36715a4a943a374e93b6` | [`es/main.pdf`](v0.8.11/es/main.pdf) | 78 | `c92ab56848470e687e61bdba04b0f047beab4ecd40f6dd1c34ee28f5055eba98` |
| v0.8.12 | [`v0.8.12/`](v0.8.12/) | [`main.pdf`](v0.8.12/main.pdf) | 74 | `c5028716d34956ccbd0a8f8bc8163f4ce94ca842da091a136c8fe45945533fe2` | [`es/main.pdf`](v0.8.12/es/main.pdf) | 78 | `a99684d000393590e26eecf693844155b2f496107bcc5db304b5e120d2debae0` |

El número de páginas es el que informa `pdfinfo`; las sumas SHA-256 identifican los bytes PDF guardados en este archivo. Compilar de nuevo con otra versión de TeX puede producir bytes distintos, aunque se usen las mismas fuentes.

## Build provenance / Procedencia de compilación

The archived PDFs were built with `pdfTeX 3.141592653-2.6-1.40.25 (TeX Live 2023)` and `BibTeX 0.99d`. `pdfinfo` and `pdftotext` from Poppler 24.02.0 were used for metadata and text checks. For every revision, the English and Spanish documents were compiled separately from the matching snapshot. The layout checker also read that revision's sources when validating its PDFs.

Los PDF archivados se compilaron con `pdfTeX 3.141592653-2.6-1.40.25 (TeX Live 2023)` y `BibTeX 0.99d`. Se usaron `pdfinfo` y `pdftotext` de Poppler 24.02.0 para revisar metadatos y texto. En cada revisión, los documentos inglés y español se compilaron por separado a partir de la instantánea correspondiente. El verificador de composición también leyó las fuentes de esa revisión al validar sus PDF.

## Rebuild a revision / Volver a compilar una revisión

Run from the repository root, substituting the desired snapshot directory for `v0.8.10`:

Ejecute desde la raíz del repositorio y sustituya `v0.8.10` por el directorio de la instantánea que desee:

```sh
cd thesis/versions/v0.8.10
pdflatex -interaction=nonstopmode -halt-on-error main.tex
bibtex main
pdflatex -interaction=nonstopmode -halt-on-error main.tex
pdflatex -interaction=nonstopmode -halt-on-error main.tex
cd es
pdflatex -interaction=nonstopmode -halt-on-error main.tex
bibtex main
pdflatex -interaction=nonstopmode -halt-on-error main.tex
pdflatex -interaction=nonstopmode -halt-on-error main.tex
cd ../../../..
python3 scripts/check-thesis-layout.py --source-root thesis/versions/v0.8.10 --pdf-root thesis/versions/v0.8.10
```

Use the same commands with `v0.8.8` or `v0.8.9` to rebuild those snapshots. These commands update the PDFs inside the selected historical directory; preserve or copy the existing files first if you need to retain the exact archived bytes and checksums listed above.

Use los mismos comandos con `v0.8.8` o `v0.8.9` para compilar esas instantáneas. Estos comandos actualizan los PDF dentro del directorio histórico seleccionado; conserve o copie primero los archivos existentes si necesita preservar exactamente los bytes archivados y las sumas indicadas arriba.
