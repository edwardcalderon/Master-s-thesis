# Política de idiomas

## Idioma predeterminado del proyecto

El inglés (`en`) es el idioma principal del trabajo interno, los archivos fuente, las
notas de investigación, los cuadernos y la documentación. Los recursos internos pueden
estar únicamente en inglés. Pueden conservarse traducciones complementarias existentes
cuando sean útiles, pero son opcionales y no constituyen un requisito de publicación.

## Superficies bilingües obligatorias

Solo dos superficies del proyecto deben estar disponibles en inglés y español:

1. **La interfaz de la aplicación web y su contenido dirigido a usuarios.** El inglés
   es el idioma predeterminado; se puede seleccionar español en la interfaz. Ambos
   archivos de idioma deben contener las mismas claves y estructura de contenido.
2. **Los PDF finales de la tesis.** Cada revisión final en inglés tiene una traducción
   completa al español. Ambos PDF comparten la misma revisión del manuscrito, se compilan
   juntos y se publican juntos. Los archivos TeX son insumos de compilación y no se
   copian a Pages.

| Función | Artefacto público en Pages |
| --- | --- |
| Inglés principal | `thesis/master-thesis.pdf` |
| Traducción obligatoria al español | `thesis/master-thesis.es.pdf` |

La revisión del manuscrito es distinta de la versión del espacio de trabajo. La
comprobación de idioma exige los locales de la aplicación y la coincidencia del idioma,
revisión, versión del espacio de trabajo y orden de capítulos de la tesis. No exige
traducir documentos internos, cuadernos, registros de tareas, configuraciones ni
recursos experimentales.

## Actualización y publicación

1. Edita el manuscrito en inglés y traduce el mismo contenido al español. Deja intactas
   ambas macros `\revisionManuscrito` mientras redactas; `pnpm release:patch
   -- --manuscript --summary "English summary" --summary-es "Resumen"` incrementa la revisión bilingüe cuando el cambio
   está listo. El sitio deriva de las fuentes TeX la revisión visible, la pregunta de
   investigación aprobada y el resumen. Ejecuta `pnpm thesis:ui:sync` para previsualizar;
   el flujo de liberación sincroniza ese contenido al preparar la revisión. El servidor
   de desarrollo también observa los archivos TeX pertinentes y recarga el sitio; los
   comandos de desarrollo, compilación, análisis estático y comprobación de tipos
   sincronizan el contenido antes de ejecutarse. `pnpm language:check` detecta contenido
   desactualizado o revisiones distintas y verifica el registro de aprobación de la
   pregunta.
2. Conserva el significado al traducir el cambio completo al español: ecuaciones, tablas,
   significado de figuras, citas, resultados, limitaciones y orden de secciones.
   Traduce o explica las etiquetas en inglés incrustadas en las figuras cuando sea
   necesario.
3. Revisa las fuentes bilingües preparadas, los PDF, el archivo y `release-state.json`;
   ejecuta `pnpm release:verify`. El alcance de interfaz es opcional y solo se incluye
   si también cambió la interfaz web. Una liberación exclusiva de interfaz omite el
   alcance del manuscrito.
4. Tras la revisión y el CI satisfactorio, publica `manuscript-vA.B.C` para una revisión
   del manuscrito, `vX.Y.Z` para una actualización de la interfaz editorial o ambas
   etiquetas cuando cambien ambas superficies. CI publica juntos los PDF en inglés y
   español como `master-thesis.pdf` y `master-thesis.es.pdf`.

Consulta el [procedimiento de versiones](../../README.es.md#seguimiento-de-versiones) para
ver la detección de alcances, las comprobaciones, el estado actual de la aplicación y las
etiquetas.

`language-policy.json` define los locales obligatorios de la aplicación y las rutas del
manuscrito. `scripts/check-language-pair.mjs` comprueba estas superficies; las
traducciones adicionales de documentos son opcionales.

---

[English](../language-policy.md)
