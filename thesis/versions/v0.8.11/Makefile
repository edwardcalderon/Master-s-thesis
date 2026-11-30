TEX=pdflatex
BIB=bibtex

.PHONY: pdf pdf-en pdf-es layout-check clean

pdf: pdf-en pdf-es layout-check

pdf-en:
	$(TEX) -interaction=nonstopmode -halt-on-error main.tex
	$(BIB) main
	$(TEX) -interaction=nonstopmode -halt-on-error main.tex
	$(TEX) -interaction=nonstopmode -halt-on-error main.tex

pdf-es:
	cd es && $(TEX) -interaction=nonstopmode -halt-on-error main.tex
	cd es && $(BIB) main
	cd es && $(TEX) -interaction=nonstopmode -halt-on-error main.tex
	cd es && $(TEX) -interaction=nonstopmode -halt-on-error main.tex

layout-check:
	python3 ../../../scripts/check-thesis-layout.py --source-root . --pdf-root .

clean:
	rm -f *.aux *.bbl *.blg *.log *.out *.toc *.lot *.lof *.pdf
	rm -f es/*.aux es/*.bbl es/*.blg es/*.log es/*.out es/*.toc es/*.lot es/*.lof es/*.pdf
