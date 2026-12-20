# Logo, Reserva única y orden — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Logo de la Unidad en tarjeta y ficha, «Reserva» única, orden alfabético y agrupación por patrulla.

**Architecture:** Reglas puras en `js/model.js` (normalizar patrulla, rango de patrulla, comparar nombres, migrar estado); `js/xlsx-read.js` normaliza al importar; `js/app.js` pinta.

**Tech Stack:** JavaScript sin compilación, `node:test`, Playwright.

**Spec:** `docs/diseno-logo-orden.md`

## Global Constraints

- Orden de patrullas: `PATROLS` de `js/model.js` (Badajoz 1 … Cáceres 3, Reserva).
- Comparación de nombres: `localeCompare(…, 'es', { sensitivity: 'base' })`.
- Preferencia de orden en `localStorage`, clave `formacion-pilotos:orden`; no marca cambios sin exportar.
- `sw.js`: `VERSION = 'v3'` y `icons/unidad-drones.png` en `FILES`.

## Review Focus

- «Reserva 2», «RESERVA», «reserva1» → «Reserva»; «Unidad» y textos desconocidos se conservan.
- Datos ya guardados en el móvil con «Reserva 1» deben verse como «Reserva» sin reimportar.
- Nombres con tilde inicial («Álvaro») van junto a la A, no al final.
- Buscar con el filtro Unidad pulsado lo suelta: la búsqueda no sale agrupada.
- Un piloto que no es de la Unidad no lleva logo.

---

### Task 1: Reglas

**Files:** Modify `js/model.js`, `js/xlsx-read.js`; Test `tests/model.test.mjs`, `tests/import.test.mjs`

**Interfaces:** Produces `normalizeUnit(unit) -> string`, `patrolRank(unit) -> number` (índice en `PATROLS`, o `PATROLS.length` si no tiene patrulla válida), `compareNames(a, b) -> number`, `migrateState(state) -> state`.

- [ ] Tests (fallan): normalización de los casos del Review Focus; `patrolRank`; `compareNames` pone «Álvaro» antes que «Ana» y «bruno» antes que «Carla»; `migrateState` normaliza `unit`; importar un Excel mínimo con «Reserva 1», «caceres 1», «Unidad» da «Reserva», «Cáceres 1», «Unidad».
- [ ] Implementar. `npm test` en verde. Commit.

### Task 2: Interfaz y logo

**Files:** Create `icons/unidad-drones.png`; Modify `js/app.js`, `css/app.css`, `sw.js`, `README.md`; Test `tests/e2e/app.e2e.mjs`

- [ ] Tests e2e (fallan): `ordena alfabéticamente y recuerda el orden` (añadir «Álvaro Primero»; *Alfabético* lo pone primero; tras recargar sigue igual; *Como en el Excel* lo pone último); `el filtro Unidad de Drones agrupa por patrulla y muestra el logo` (Carla a Reserva; grupos en orden «Badajoz 3», «Cáceres 2», «Reserva»; tarjeta de Ana con logo, Bruno sin logo; ficha de Ana con logo).
- [ ] Implementar; `migrateState` al cargar. `npm test` y `npm run e2e` en verde. Commit.
