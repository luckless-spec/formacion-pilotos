// Excel de prueba con nombres inventados y fechas relativas a hoy.
import '../setup.mjs';
import { emptyState, addPilot, addAcuPerson, STATUS } from '../../js/model.js';
import { exportWorkbook } from '../../js/xlsx-write.js';

export function shift(today, days) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function buildSynthetic(today) {
  const s = emptyState();
  s.meta.noteAuthor = 'Autor Prueba';
  s.meta.acuTitle = 'TÍTULO DE PRUEBA';
  s.meta.acuSubtitle = 'SUBTÍTULO DE PRUEBA';
  const [a13, a2] = s.pilotColumns;
  const sts = s.pilotColumns.find(c => c.header === 'Habilitado STS');
  const mk = (name, date, status = STATUS.ACTIVO) => {
    const p = addPilot(s, name);
    p.status = status;
    if (date) p.values[a13.id] = { t: 'd', v: date };
    return p;
  };
  const ana = mk('Ana Caducada', shift(today, -10));
  ana.unit = 'Unidad';
  ana.cellNotes[a2.id] = 'Falta certificado A2';
  mk('Bruno Próximo', shift(today, 30)).values[sts.id] = { t: 's', v: 'SOLO TIENE TEÓRICO' };
  mk('Carla Al Día', shift(today, 400));
  mk('Diego Baja', shift(today, -100), STATUS.BAJA);
  mk('Eva Sin Títulos', null, STATUS.SIN_TITULOS);
  const q = addAcuPerson(s, 'Fermín ACU');
  q.values[s.acuColumns[0].id] = { t: 'd', v: '2026-03-06' };
  return exportWorkbook(s);
}
