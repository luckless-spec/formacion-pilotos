import { expiryLevel } from './dates.js';

export const STATUS = { ACTIVO: 'activo', SIN_TITULOS: 'sin_titulos', BAJA: 'baja' };

// Columnas C–K de la hoja "Formación Pilotos UAS", en el orden del Excel.
export const PILOT_COLUMN_DEFAULTS = [
  { header: 'Caducidad A1/A3', kind: 'expiry', short: 'A1/A3' },
  { header: 'Caducidad A2', kind: 'expiry', short: 'A2' },
  { header: 'Caducidad STS', kind: 'expiry', short: 'STS' },
  { header: 'Caducidad Radiofonista', kind: 'expiry', short: 'Radio' },
  { header: 'Avisado para que renueve certificados (fecha aviso)', kind: 'date', short: 'Aviso renovación' },
  { header: 'Habilitado STS', kind: 'choice', short: 'Habilitado STS' },
  { header: 'Curso Matrice 350 RTK (ACRE)', kind: 'date', short: 'Matrice 350 RTK' },
  { header: 'Refresco aptitudes prácticas y teóricas', kind: 'date', short: 'Refresco' },
  { header: 'Curso ERP', kind: 'date', short: 'ERP' },
];

export const STS_CHOICES = ['SÍ', 'NO', 'SOLO TIENE TEÓRICO'];
export const ACU_COLUMN_DEFAULT = 'Formación inicial funciones como Resp. Seg. Operacional';

let counter = 0;
export function newId() {
  counter += 1;
  return `${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function kindForHeader(header) {
  if (/^\s*caducidad/i.test(header)) return 'expiry';
  if (/habilitado\s+sts/i.test(header)) return 'choice';
  return 'date';
}

export function shortForHeader(header) {
  const known = PILOT_COLUMN_DEFAULTS.find(c => c.header === header);
  if (known) return known.short;
  return header.replace(/^\s*(caducidad|curso)\s+/i, '').trim() || header;
}

export function makePilotColumn(header) {
  return { id: newId(), header, kind: kindForHeader(header), short: shortForHeader(header) };
}

export function emptyState() {
  return {
    version: 1,
    meta: { noteAuthor: '', unitHeader: 'Columna1', acuTitle: '', acuSubtitle: '', logo: null, lastImport: null, lastExport: null, dirty: false },
    pilotColumns: PILOT_COLUMN_DEFAULTS.map(c => ({ id: newId(), ...c })),
    pilots: [],
    acuColumns: [{ id: newId(), header: ACU_COLUMN_DEFAULT }],
    acu: [],
  };
}

export function addPilot(state, name) {
  const p = { id: newId(), name, unit: '', status: STATUS.ACTIVO, notes: {}, values: {}, cellNotes: {} };
  state.pilots.push(p);
  return p;
}

export function addAcuPerson(state, name) {
  const p = { id: newId(), name, nameNote: '', values: {}, cellNotes: {} };
  state.acu.push(p);
  return p;
}

export function addPilotColumn(state, header) {
  const c = { id: newId(), header, kind: 'date', short: shortForHeader(header) };
  state.pilotColumns.push(c);
  return c;
}

export function addAcuColumn(state, header) {
  const c = { id: newId(), header };
  state.acuColumns.push(c);
  return c;
}

const RANK = { none: 0, ok: 1, soon: 2, expired: 3 };

// Peor nivel de caducidad de un piloto: 'expired' | 'soon' | 'ok' | 'none'.
export function pilotLevel(state, pilot, today) {
  let worst = 'none';
  for (const c of state.pilotColumns) {
    if (c.kind !== 'expiry') continue;
    const val = pilot.values[c.id];
    const lvl = val && val.t === 'd' ? expiryLevel(val.v, today) : 'none';
    if (RANK[lvl] > RANK[worst]) worst = lvl;
  }
  return worst;
}

export function canFly(pilot) {
  return pilot.status === STATUS.ACTIVO;
}

export function counts(state, today) {
  const out = { expired: 0, soon: 0, ok: 0 };
  for (const p of state.pilots) {
    if (!canFly(p)) continue;
    const lvl = pilotLevel(state, p, today);
    if (lvl !== 'none') out[lvl] += 1;
  }
  return out;
}
