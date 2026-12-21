# Historical manuscript PDFs / Archivo de PDF históricos

This archive preserves a bilingual PDF pair for each of the five latest source snapshots currently recorded here. The sources and PDFs are version-matched: each file was built from the `main.tex`, chapter files, bibliography, figures, and data in the same version directory. These are historical snapshots, not claims that each version is the currently approved manuscript.

Este archivo conserva una pareja de PDF bilingües para cada una de las cinco instantáneas de fuentes más recientes registradas aquí. Las fuentes y los PDF corresponden a la misma revisión: cada archivo se compiló a partir de `main.tex`, los capítulos, la bibliografía, las figuras y los datos de su propio directorio de versión. Son instantáneas históricas; no se afirma que cada revisión sea la versión actualmente aprobada del manuscrito.

## Archived revisions / Revisiones archivadas

| Revision / Revisión | Source snapshot / Instantánea de fuentes | English PDF / PDF en inglés | Pages / Páginas | SHA-256 | PDF en español / Spanish PDF | Pages / Páginas | SHA-256 |
|---|---|---|---:|---|---|---:|---|
| v0.8.14 | [`v0.8.14/`](v0.8.14/) | [`main.pdf`](v0.8.14/main.pdf) | 74 | `b807696dfe2baf0c21bf3cdeba6bc795d393e773e6f776a17ccf95698e098820` | [`es/main.pdf`](v0.8.14/es/main.pdf) | 79 | `1ddb81d2d1a03467adfda29a90864da9a7cefbb765000e8d0975ee176ca04e93` |
| v0.8.17 | [`v0.8.17/`](v0.8.17/) | [`main.pdf`](v0.8.17/main.pdf) | 77 | `67c57c68f7ad760fe7ee9c9e398664442fe9d7bea4449ba99529c13f0c9eb686` | [`es/main.pdf`](v0.8.17/es/main.pdf) | 82 | `f126939003777bd6128fa6dfcd5b62c930001dd680dc02f9491009686f8d3f63` |
| v0.8.18 | [`v0.8.18/`](v0.8.18/) | [`main.pdf`](v0.8.18/main.pdf) | 77 | `8e72fbe689096209ba4426692c241d333949b357936ee05dc9a16e25424548be` | [`es/main.pdf`](v0.8.18/es/main.pdf) | 82 | `546d19e193a84616eb1eb87f9f9794c4937e94722b6536c5c5458a479f9bfb1f` |
| v0.8.19 | [`v0.8.19/`](v0.8.19/) | [`main.pdf`](v0.8.19/main.pdf) | 77 | `97c493e9ea30f81871abc11937e08284567f01aacf223456d46057925df3bc77` | [`es/main.pdf`](v0.8.19/es/main.pdf) | 82 | `db6844b33429a673a320e7fdf5adb0758ed39f33c4d004f071ff58dba7580809` |
| v0.8.20 | [`v0.8.20/`](v0.8.20/) | [`main.pdf`](v0.8.20/main.pdf) | 85 | `1774692e9e331b793c723a23d28d615a63e4eafe735f1b81b871f633397aa970` | [`es/main.pdf`](v0.8.20/es/main.pdf) | 91 | `0427d8299bb770e5e9d7ff3e72d33c6bb411d919127f5e4c6f1c128bd96135cb` |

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
