import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STATUS, emptyState, addPilot, addPilotColumn, addAcuColumn, counts, PILOT_COLUMN_DEFAULTS } from '../js/model.js';

function stateWithPilots() {
  const s = emptyState();
  const cad = s.pilotColumns.filter(c => c.kind === 'expiry');
  const mk = (name, status, dates) => {
    const p = addPilot(s, name);
    p.status = status;
    dates.forEach((d, i) => { if (d) p.values[cad[i].id] = { t: 'd', v: d }; });
    return p;
  };
  mk('Caducado', STATUS.ACTIVO, ['2030-01-01', '2026-01-01']);
  mk('Próximo', STATUS.ACTIVO, ['2027-01-15']);
  mk('Al día', STATUS.ACTIVO, ['2030-01-01', '2031-01-01']);
  mk('Baja caducado', STATUS.BAJA, ['2020-01-01']);
  mk('Sin títulos caducado', STATUS.SIN_TITULOS, ['2020-01-01']);
  mk('Sin fechas', STATUS.ACTIVO, []);
  return s;
}

test('emptyState trae las columnas C–K del Excel en orden', () => {
  const s = emptyState();
  assert.deepEqual(s.pilotColumns.map(c => c.header), PILOT_COLUMN_DEFAULTS.map(c => c.header));
  assert.equal(s.pilotColumns[0].header, 'Caducidad A1/A3');
  assert.equal(s.pilotColumns.filter(c => c.kind === 'expiry').length, 4);
  assert.equal(s.pilotColumns.find(c => c.header === 'Habilitado STS').kind, 'choice');
});

test('addPilot añade al final con estado activo', () => {
  const s = emptyState();
  addPilot(s, 'Uno'); const p = addPilot(s, 'Dos');
  assert.equal(s.pilots.at(-1), p);
  assert.equal(p.status, STATUS.ACTIVO);
  assert.equal(p.unit, '');
});

test('addPilotColumn y addAcuColumn crean columnas nuevas al final', () => {
  const s = emptyState();
  const c = addPilotColumn(s, 'Curso X');
  assert.equal(s.pilotColumns.at(-1), c);
  assert.equal(c.kind, 'date');
  const a = addAcuColumn(s, 'Reciclaje');
  assert.equal(s.acuColumns.at(-1), a);
});

test('counts solo cuenta pilotos activos, en su peor nivel', () => {
  assert.deepEqual(counts(stateWithPilots(), '2026-12-20'), { expired: 1, soon: 1, ok: 1 });
});
