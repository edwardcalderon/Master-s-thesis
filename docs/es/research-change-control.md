# Control de cambios de investigación

El autor solicitó este control el 2026-12-13. Se conserva el texto de los objetivos y las preguntas. El manuscrito formula proposiciones analíticas y preguntas de evaluación, no hipótesis sobre mercados observados; las proposiciones también quedan protegidas. El primer registro fija una línea base después de la revisión explicativa y de notación autorizada. No aprueba objetivos nuevos, decisiones del director ni un protocolo de pronóstico.

`thesis/research-control.json` conserva instantáneas completas en inglés y español del objetivo general, OE1–OE4, las dos proposiciones y las tres preguntas. Los registros posteriores deben conservar la historia y guardar el nuevo texto completo, fecha, razón, procedencia y evidencia de aprobación explícita. El historial anterior de `thesis/question-control.json` se mantiene; cambiar preguntas requiere actualizar ambos controles. Las comprobaciones se ejecutan con `pnpm thesis:questions:check`, `pnpm language:check`, la compilación de PDF y la verificación de publicación. El archivo del manuscrito conserva ambos registros.

## Procedimiento

1. Mantener la propuesta fuera de los bloques activos protegidos. Registrar el texto anterior o su línea base, el texto propuesto exacto en ambos idiomas, razón, impacto sobre alcance/métodos/resultados y necesidad de revisión del director. Las primeras propuestas están en [la revisión editorial](../../thesis/editorial-reviews/2026-12-13.md).
2. Obtener aprobación explícita de una cuenta aprobadora autorizada (véase abajo) sobre el texto y su razón. Una solicitud editorial general, el silencio o el resultado de las comprobaciones no equivalen a aprobación.
3. Añadir un registro a `research-control.json` con `status: "approved"`, ID único, `previous` igual al ID anterior, fecha ISO, `approvedBy` igual a la cuenta aprobadora autorizada que comentó (`"edwardcalderon"` o `"edcalderon"`), `rationale`, `provenance`, todos los textos bilingües `claims` y el enlace `approvalUrl` al comentario de la cuenta aprobadora. Actualizar `activeRecord` sin modificar registros anteriores. Cambiar preguntas también requiere el registro del control anterior.
4. Calcular `approvalDigest(record)` con [el verificador](../../scripts/check-research-control.mjs), guardar el resultado en `approvalSha256` y obtener de una cuenta aprobadora autorizada un comentario en una incidencia del repositorio con la línea exacta:

   ```text
   APPROVE RESEARCH CHANGE <record-id> <approvalSha256>
   ```

   El comentario debe corresponder al enlace completo `https://github.com/edwardcalderon/Master-s-thesis/issues/<number>#issuecomment-<id>`. Vincula la decisión al texto y la razón exactos. El asistente no debe publicarlo en nombre del autor. Aprobar una redacción no satisface los requisitos del director para ejecutar experimentos.
5. Actualizar los bloques con el texto aprobado. Ejecutar el control de preguntas y `node --test scripts/check-research-control.test.mjs`. Comprobar la evidencia con `node scripts/check-research-control.mjs --base-ref origin/main --verify-approvals`. CI consulta la API de GitHub y verifica autor, URL, ID y hash. La comprobación local sin red valida textos e historia, pero no autentica una decisión remota.
6. Preparar una revisión del manuscrito mediante `pnpm release:patch -- --manuscript ...` y completar el flujo normal de PR y publicación. Añadir una decisión no publica el borrador.

Si el autor aprueba en el chat, conservar la instrucción y su razón en la procedencia de la propuesta y obtener su confirmación del hash en el comentario enlazado antes de modificar texto protegido. No inventar evidencia. Conservar propuestas rechazadas o reemplazadas fuera de los registros activos.

## Cuentas aprobadoras autorizadas

Dos cuentas de GitHub pueden aprobar cambios de investigación: `edwardcalderon`, autor de la tesis y propietario del repositorio, y `edcalderon`, mantenedor principal. El mantenedor fue añadido el 2026-12-17 por instrucción explícita del mantenedor del repositorio. La lista es `authorizedApprovers` en [el verificador](../../scripts/check-research-control.mjs), y el `approver` del registro sigue siendo `edwardcalderon`. CI exige que la cuenta que comenta esté en la lista y coincida con `approvedBy` del registro, de modo que un comentario no puede registrarse a nombre de la otra cuenta. Ninguna otra cuenta, ni un colaborador ni el asistente, puede aprobar. Cambiar la lista es una modificación revisada del verificador, de sus pruebas y de esta página, nunca una edición del registro. La aprobación del mantenedor no sustituye los requisitos del director para THESIS-006 ni la pausa de DATA-001.

## Límites y referencias al repositorio

El control rechaza cambios silenciosos y reescrituras de historia frente a la base Git. No impide modificar el propio verificador: la aplicación al fusionar requiere reglas de rama con CI y revisión humana. Esta tarea no cambia esas reglas. La revisión del director para THESIS-006 y la pausa de DATA-001 siguen siendo requisitos separados.

Citar el repositorio una vez en la bibliografía y usar enlaces descriptivos a archivos, protocolos, datos y manifiestos concretos. Los enlaces de evidencia deben fijar un commit existente, como explica [GitHub](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files). Si se deposita un archivo de preservación, citar su DOI real de versión; [Zenodo distingue DOI de versión y DOI de concepto](https://zenodo.org/help/versioning). Aquí no se afirma ni se inventa un DOI. Los PDF anónimos suprimen las URL del repositorio.

[English](../research-change-control.md)
