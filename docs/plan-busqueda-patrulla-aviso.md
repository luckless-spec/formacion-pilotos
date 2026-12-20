# Búsqueda, patrulla y aviso — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Buscar a cualquier piloto sin filtros previos, elegir su patrulla de la Unidad de Drones y borrar el aviso de renovación cuando renueva todo.

**Architecture:** Lógica pura en `js/model.js` (probada con `node:test`); la interfaz en `js/app.js` solo la usa (probada con Playwright). La patrulla reutiliza `pilot.unit`, que ya se exporta a la columna B.

**Tech Stack:** JavaScript sin compilación, `node:test`, Playwright con el Chromium del sistema.

**Spec:** `docs/diseno-busqueda-patrulla-aviso.md`

## Global Constraints

- Patrullas, en este orden y con esta grafía: `Badajoz 1`, `Badajoz 2`, `Badajoz 3`, `Cáceres 1`, `Cáceres 2`, `Cáceres 3`, `Reserva`.
- Columna B del Excel = `pilot.unit`; vacía = no pertenece. Nada se reescribe al importar.
- «Al día» = `expiryLevel(...) === 'ok'` (más de 120 días), la misma regla que el semáforo.
- Ningún dato personal real en el repositorio (lo comprueba `tests/privacy.test.mjs`).
- Subir `VERSION` de `sw.js` para que los móviles instalados se actualicen.

## Review Focus

- Buscar con un grupo pulsado (p. ej. «Caducados») debe encontrar a un piloto al día, de baja o sin títulos.
- Palabras en otro orden o sin tildes («dia carla») deben encontrar «Carla Al Día».
- Un piloto con «Reserva 1» en la columna B no debe perder ese valor al abrir y guardar otra cosa.
- Renovar una titulación cuando otra sigue próxima o caducada no debe borrar el aviso.
- Un piloto sin ninguna fecha de caducidad no debe perder el aviso.

---

### Task 1: Reglas en el modelo

**Files:**
- Modify: `js/model.js`
- Test: `tests/model.test.mjs`

**Interfaces:**
- Produces: `fold(s) -> string`; `matchesQuery(pilot, query) -> boolean`; `PATROLS: string[]`;
  `patrolLabel(unit) -> string`; `avisoColumn(state) -> column | undefined`;
  `renewedAll(state, pilot, today) -> boolean`; `clearAvisoIfRenewed(state, pilot, today) -> value | null`.

- [ ] **Step 1: Write the failing tests** in `tests/model.test.mjs`:
  - `matchesQuery`: «dia carla» encuentra «Carla Al Día»; «caceres 2» encuentra a quien tiene unit «Cáceres 2»; «zzz» no; consulta vacía encuentra a todos.
  - `patrolLabel`: `'Badajoz 1'` → `'Badajoz 1'`; `'Unidad'` y `' unidad '` → `'Unidad, falta la patrulla'`; `'Reserva 1'` → `'Reserva 1'`; `''` → `'No pertenece'`.
  - `clearAvisoIfRenewed`: todas con fecha al día → borra y devuelve el valor anterior; una próxima o caducada → `null` y no borra; casillas vacías no cuentan; sin ninguna fecha → `null`; texto en una caducidad → `null`; sin aviso → `null`.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL, las funciones no existen.
- [ ] **Step 3: Implement** en `js/model.js`. `avisoColumn` = primera columna no `choice` cuyo encabezado contiene «avisado».
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 2: Interfaz

**Files:**
- Modify: `js/app.js`, `css/app.css` (si hace falta), `tests/e2e/app.e2e.mjs`

**Interfaces:**
- Consumes: todo lo de la Task 1.

- [ ] **Step 1: Write the failing e2e tests** (tras «importar con cambios sin exportar…», con el Excel sintético recién importado):
  - `el buscador encuentra a cualquier piloto aunque haya un grupo o filtro pulsado`: pulsar «Caducados», escribir «carla» → sale Carla y «Caducados» queda sin pulsar; «diego» → sale Diego (baja); «dia carla» → Carla; tocarla abre su ficha; con «carla» escrito, pulsar «Sin títulos» vacía el buscador y sale solo Eva.
  - `elige la patrulla de la Unidad de Drones`: la ficha de Ana muestra «Unidad, falta la patrulla»; elegir «Cáceres 2» → ficha y tarjeta lo muestran; el filtro «Unidad de Drones» la incluye; nuevo piloto con patrulla «Badajoz 3»; el Excel exportado trae «Cáceres 2» y «Badajoz 3» en la columna B.
  - `al renovar todas las titulaciones se quita el aviso`: Bruno con A2 próxima y aviso hoy; renovar A1/A3 → el aviso sigue; renovar A2 → mensaje «se ha quitado el aviso» y la casilla queda vacía.
- [ ] **Step 2: Run** `npm run e2e` — Expected: FAIL en los tres.
- [ ] **Step 3: Implement**: buscador arriba y excluyente con grupos y filtros; filtro «Unidad de Drones»; apartado «Unidad de Drones» en la ficha con selector de patrulla (más el valor antiguo si no está en la lista) y nota; selector en «Nuevo piloto»; borrado del aviso al guardar o vaciar una caducidad, con mensaje.
- [ ] **Step 4: Run** `npm run e2e` y `npm test` — Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 3: Instrucciones y versión

**Files:**
- Modify: `README.md`, `sw.js`

- [ ] **Step 1:** README: buscar, patrulla y aviso. `sw.js`: `VERSION = 'v2'`.
- [ ] **Step 2: Run** `npm test` y `npm run e2e` — Expected: PASS.
- [ ] **Step 3: Commit.**
