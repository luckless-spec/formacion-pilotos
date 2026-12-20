"""Compara el Excel exportado con el original, celda a celda.

Uso: python3 -I tests/check_export.py ORIGINAL.xlsx EXPORTADO.xlsx
Sale con código 1 si encuentra diferencias (salvo los colores de fila que el
usuario pidió unificar y las reglas de formato condicional rotas del original).
"""
import sys
import openpyxl

YELLOW, RED = 'FFFFFF00', 'FFFF0000'
errors = []


def note(c):
    if not c.comment:
        return None
    t = c.comment.text
    return t.split(':', 1)[1].strip() if ':' in t else t.strip()


def fill(c):
    fg = c.fill.fgColor
    return fg.rgb if fg.type == 'rgb' else ('theme', fg.theme, round(fg.tint, 2))


def compare_sheet(o, e, rows, cols, check_fill=False):
    for r in range(1, rows + 1):
        for k in range(1, cols + 1):
            oc, ec = o.cell(r, k), e.cell(r, k)
            if oc.value != ec.value:
                errors.append(f'{o.title}!{oc.coordinate}: valor {oc.value!r} != {ec.value!r}')
            if note(oc) != note(ec):
                errors.append(f'{o.title}!{oc.coordinate}: nota {note(oc)!r} != {note(ec)!r}')
            if oc.value is not None and oc.is_date != ec.is_date:
                errors.append(f'{o.title}!{oc.coordinate}: formato fecha distinto')
        if check_fill and r > 1:
            of, ef = fill(o.cell(r, 1)), fill(e.cell(r, 1))
            expected = of if of in (YELLOW, RED) else ('theme', 9, 0.8)
            if ef != expected:
                errors.append(f'{o.title}!A{r}: relleno {ef} (esperado {expected})')


def main(orig_path, exp_path):
    o = openpyxl.load_workbook(orig_path)
    e = openpyxl.load_workbook(exp_path)
    if o.sheetnames != e.sheetnames:
        errors.append(f'hojas {o.sheetnames} != {e.sheetnames}')
    o1, e1 = o.worksheets[0], e.worksheets[0]
    compare_sheet(o1, e1, 100, 11, check_fill=True)
    if e1['AM1'].value != 'SOLO TIENE TEÓRICO':
        errors.append('AM1 no contiene SOLO TIENE TEÓRICO')
    t = e1.tables.get('Tabla1')
    if not t or t.ref != 'A1:K100' or t.tableStyleInfo.name != 'TableStyleMedium2':
        errors.append(f'tabla: {t and t.ref}')
    if [c.name for c in t.tableColumns] != [c.name for c in o1.tables['Tabla1'].tableColumns]:
        errors.append('columnas de la tabla distintas')
    dv = e1.data_validations.dataValidation
    if len(dv) != 1 or str(dv[0].sqref) != 'H2:H100' or dv[0].formula1 != '"SÍ, NO, SOLO TIENE TEÓRICO"':
        errors.append('desplegable Habilitado STS distinto')
    cf = {str(k.sqref): [r.formula for r in v] for k, v in e1.conditional_formatting._cf_rules.items()}
    if cf.get('C2:F100') != [['C2<TODAY()'], ['C2-TODAY()<=120'], ['C2>TODAY()']] or cf.get('H2:H100') != [['$AM$1']]:
        errors.append(f'formato condicional: {cf}')
    for col in 'ABCDEFGHIJKL':
        ow, ew = o1.column_dimensions[col].width, e1.column_dimensions[col].width
        if abs((ow or 0) - (ew or 0)) > 0.01:
            errors.append(f'ancho columna {col}: {ow} != {ew}')
    if e1.freeze_panes != 'A2':
        errors.append(f'inmovilizar: {e1.freeze_panes}')
    o2, e2 = o.worksheets[1], e.worksheets[1]
    compare_sheet(o2, e2, 25, 5)
    if sorted(map(str, o2.merged_cells.ranges)) != sorted(map(str, e2.merged_cells.ranges)):
        errors.append('celdas combinadas de la hoja 2 distintas')
    if len(e2._images) != 1:
        errors.append('falta el logo en la hoja 2')
    if e2.auto_filter.ref != 'A3:E4':
        errors.append(f'autofiltro hoja 2: {e2.auto_filter.ref}')
    for col in 'ABCDE':
        if abs(o2.column_dimensions[col].width - e2.column_dimensions[col].width) > 0.01:
            errors.append(f'ancho hoja 2 columna {col}')
    for line in errors:
        print('DIFERENCIA', line)
    print('OK' if not errors else f'{len(errors)} diferencias')
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
