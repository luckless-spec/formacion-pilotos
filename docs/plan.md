# App Formación Pilotos UAS — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA instalable que gestiona la formación de pilotos y ACU/ACA con datos solo en el móvil, e importa/exporta el Excel de la oficina con el mismo aspecto.

**Architecture:** HTML/CSS/JS sin compilación (módulos ES), servida por GitHub Pages. Estado en IndexedDB. Lectura del .xlsx con JSZip + DOMParser; escritura generando el XML de cada parte a partir de `styles.xml` y `theme1.xml` del original (sin datos personales). Service worker para uso sin conexión.

**Tech Stack:** JS (ES2020), JSZip 3.10 (incluida en `js/vendor/`), IndexedDB, Web Share API. Tests: `node:test` + `@xmldom/xmldom` (DOMParser en Node), Playwright (Chromium preinstalado), Python/openpyxl + LibreOffice para comprobar el Excel.

**Spec:** `docs/diseno.md`

## Global Constraints

- Ningún nombre, nota, título de la hoja 2, logo ni ruta del Excel original en el repositorio. El Excel real nunca se sube; los tests que lo usan lo leen de `$FIXTURE_XLSX` y se saltan si no existe.
- Umbral "próximo a caducar": 120 días (`fecha - hoy <= 120`), caducado: `fecha < hoy`.
- Estados: `activo`, `sin_titulos` (relleno FFFFFF00), `baja` (relleno FFFF0000).
- Nombres de hoja: `Formación Pilotos UAS`, `Formación ACU y ACA`. Tabla `Tabla1`, estilo `TableStyleMedium2`.
- Desplegable H: `"SÍ, NO, SOLO TIENE TEÓRICO"`; celda auxiliar `AM1` = `SOLO TIENE TEÓRICO`.
- Interfaz en español, usable con una mano en 360 px de ancho.

## Review Focus

1. Importar un Excel que no es el de formación (u otro .xlsx cualquiera) → mensaje claro, los datos actuales no se tocan.
2. Nombres con caracteres especiales (`&`, `<`, comillas, espacios duros U+00A0, tildes) → se conservan y el XML exportado es válido.
3. Nota en una celda vacía (sin fecha) → se exporta el comentario igualmente.
4. Formación nueva añadida y luego exportada/importada → la columna sobrevive al viaje de ida y vuelta.
5. Cerrar la app a mitad de edición → lo guardado antes no se pierde (cada cambio se guarda al momento).

Cada punto tiene su test en la tarea que posee ese código.

---

### Task 1: Base del proyecto, fechas y modelo

**Files:**
- Create: `package.json`, `.gitignore`, `js/vendor/jszip.min.js`, `js/dates.js`, `js/model.js`, `tests/setup.mjs`, `tests/dates.test.mjs`, `tests/model.test.mjs`

**Interfaces:**
- Produces:
  - `dates.js`: `serialToISO(n:number):string`, `isoToSerial(iso:string):number` (época 1899-12-30), `todayISO():string`, `daysBetween(fromISO, toISO):number`, `expiryLevel(iso|null, todayISO):'expired'|'soon'|'ok'|'none'`, `formatDate(iso):string` (`dd/mm/aaaa`).
  - `model.js`: `STATUS = {ACTIVO:'activo', SIN_TITULOS:'sin_titulos', BAJA:'baja'}`; `PILOT_COLUMN_DEFAULTS` (C..K: `{header, kind, short}` con kind `expiry|date|choice`), `newId()`, `emptyState()`, `addPilot(state, name)`, `addPilotColumn(state, header)`, `addAcuColumn(state, header)`, `counts(state, todayISO) → {expired, soon, ok}` (solo `activo`; un piloto cuenta en el peor nivel de sus caducidades; sin ninguna caducidad no cuenta).
  - Forma del estado: `{version:1, meta:{noteAuthor, acuTitle, acuSubtitle, logo:{base64,ext}|null, lastImport, lastExport, dirty}, pilotColumns:[{id,header,kind,short}], pilots:[{id,name,unit,status,notes:{name?,unit?},values:{[colId]:{t:'d'|'s',v}|undefined},cellNotes:{[colId]:string}}], acuColumns:[{id,header}], acu:[{id,name,nameNote,values,cellNotes}]}`.

- [ ] Tests: `serialToISO(46105) === '2026-03-24'`, `isoToSerial('2030-03-01') === 47543`; `expiryLevel('2026-12-19','2026-12-20')==='expired'`, `('2027-04-19','2026-12-20')==='soon'` (120 días), `('2027-04-20',…)==='ok'`, `(null,…)==='none'`; `counts` ignora `baja` y `sin_titulos`.
- [ ] Ejecutar `node --test tests/` → FAIL; implementar; → PASS; commit.

### Task 2: Importar el Excel

**Files:**
- Create: `js/xlsx-read.js`, `tests/import.test.mjs`

**Interfaces:**
- Consumes: Task 1.
- Produces: `async importWorkbook(arrayBuffer) → state` ; lanza `Error('NO_ES_FORMACION')` si no hay hoja con encabezado A1 `Nombre y apellidos` y una columna `Caducidad`.

Reglas: hoja 1 = la llamada `Formación Pilotos UAS` (si no, la primera); encabezados contiguos desde A1; filas con nombre en A. Columna B = unidad. Tipo por encabezado: `/^Caducidad/i` → expiry, `/Habilitado STS/i` → choice, resto → date. Número → fecha (serial); texto → `{t:'s'}`. Estado por el relleno de la celda A (`fgColor rgb` FFFFFF00 / FFFF0000). Comentarios: texto sin el prefijo `Autor:` ni el salto inicial; autor → `meta.noteAuthor`. Hoja 2: título B1 → `acuTitle`, A2 → `acuSubtitle`, encabezados de formación en fila 4 desde B (no vacíos), personas desde fila 5 con nombre. Logo: primera imagen de la hoja 2.

- [ ] Tests con `$FIXTURE_XLSX` (se saltan si falta): 99 pilotos, 13 ACU; 7 `sin_titulos`, 1 `baja`; 17 notas en pilotos y 8 en ACU; `values` del primer piloto C = `2026-03-24`; I de "Antonio José Romero Castaño" = `{t:'s', v:'Pendiente certificado'}`; nota A de la fila de "José Luis Roldán Murillo" = `Jubilado`; `acuColumns.length === 1`; logo presente.
- [ ] Test sin fixture: un .xlsx que no es de formación → `NO_ES_FORMACION`.
- [ ] FAIL → implementar → PASS → commit.

### Task 3: Exportar el Excel

**Files:**
- Create: `tools/build_template.py`, `js/xlsx-template.js` (generado), `js/xlsx-write.js`, `tests/export.test.mjs`, `tests/check_export.py`, `tests/privacy.test.mjs`

**Interfaces:**
- Consumes: Tasks 1–2.
- Produces: `async exportWorkbook(state) → Uint8Array` (.xlsx).

Estilos (índices de `cellXfs` del original): hoja 1 encabezados A,B=20; C–F=1; G=12; H=10; I=5; J=11; K y nuevas=5; columna vacía final=5. Datos A,B: activo 13, sin_titulos 15, baja 16. C–F y H: 4. G: 6. J: fecha 18 / resto 17. I, K y nuevas: fecha 8 / resto 9. Columna vacía final: 9. Anchos: A,B 35.6640625; C 21; D 14.88671875; E 18.5546875; F 23.6640625; G 47.88671875; H 15.44140625; I 21.5546875; J 23.44140625; K 20.21875; nuevas y final 19.44140625. Alto fila 1 = 43.8, resto 25.05. Panel inmovilizado ySplit=1, zoom 96. Formato condicional sobre `C2:F{n}`: `C2<TODAY()` dxf 17 p1, `C2-TODAY()<=120` dxf 16 p2, `C2>TODAY()` dxf 15 p3; `H2:H{n}` cellIs equal `$AM$1` dxf 8 p4. Validación lista en `H2:H{n}`. Tabla `A1:{última}{n}` con `dataDxfId` 33..23 para A..K como el original. Hoja 2: A1 s7, B1:E1 s34/35/35/36 (combinadas, más columnas → se extiende), A2:E2 s37/38/38/39 (combinadas), A3 s40, B3.. s41 (combinadas), A4 s41, fila 4 encabezados s5; datos A s3, B.. fecha 8 / vacío 9; filas vacías con formato hasta la 25; altos 90.6 / 24.6 / 32.4 / 31.2 / 25.05; autofiltro `A3:{última}4`; logo en A1 si existe. Comentarios con autor `meta.noteAuthor` en negrita Tahoma 9, VML de notas ocultas.

- [ ] `build_template.py ORIGINAL.xlsx` genera `js/xlsx-template.js` solo con `styles.xml` y `theme1.xml`.
- [ ] Test sin fixture (ida y vuelta): estado sintético con `&`, `<`, U+00A0, tildes, nota en celda vacía, columna nueva "Curso X", un `baja` y un `sin_titulos` → `exportWorkbook` → `importWorkbook` devuelve los mismos datos.
- [ ] Test con fixture: importar original → exportar → importar = mismo estado.
- [ ] `tests/check_export.py`: openpyxl abre el exportado; compara celda a celda valores y comentarios con el original; comprueba tabla, desplegable, formato condicional y rellenos; LibreOffice lo convierte a PDF sin error (comparación visual a ojo).
- [ ] `privacy.test.mjs`: ningún fichero del repo contiene `Castano`, `juntaex`, `ESPm0`, ni nombres de pilotos del fixture (si existe).
- [ ] FAIL → implementar → PASS → commit.

### Task 4: Almacenamiento y PWA

**Files:**
- Create: `js/store.js`, `sw.js`, `manifest.webmanifest`, `icons/*.png`, `tools/make_icons.py`

**Interfaces:**
- Produces: `store.js`: `async loadState() → state|null`, `async saveState(state)`, `async requestPersistence() → boolean`.

- [ ] Service worker: caché versionada con todos los ficheros de la app; cache-first; nueva versión activa al recargar.
- [ ] Verificado en Task 5 (E2E: recargar conserva los datos; offline carga la app).
- [ ] Commit.

### Task 5: Interfaz

**Files:**
- Create: `index.html`, `css/app.css`, `js/app.js`, `tests/e2e.mjs`

**Interfaces:**
- Consumes: todo lo anterior.

Pantallas según `docs/diseno.md` (Inicio con contadores y filtros, tarjeta con 4 pastillas, ficha por grupos, editor de campo con fecha/texto/nota/borrar, "Avisado hoy", alta de piloto, ACU y ACA, Datos: importar/exportar/autor/formaciones/último exportado, aviso de cambios sin exportar). Cada cambio llama a `saveState` y marca `meta.dirty`. Exportar: `navigator.share({files})` si `canShare`, si no descarga. Texto de datos siempre con `textContent`.

- [ ] E2E (Playwright, 390×844): app vacía muestra "Importar Excel"; importar el fixture sintético; contadores visibles; buscar un piloto; cambiar una caducidad y ver el color; añadir piloto; "Avisado hoy"; añadir formación; recargar → datos siguen; exportar → descarga .xlsx válido que se importa igual; importar un .xlsx no válido → mensaje y datos intactos. Capturas en 390 px para revisión visual.
- [ ] Commit.

### Task 6: Publicación

- [ ] `README.md` en español: cómo instalar en iPhone/Android, primera importación, exportar y sustituir el Excel, copia de seguridad.
- [ ] Repositorio en la cuenta GitHub del usuario, push, activar GitHub Pages (rama `main`, raíz), comprobar la URL pública.
