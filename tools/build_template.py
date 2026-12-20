"""Genera js/xlsx-template.js con las partes de formato del Excel original.

Solo copia styles.xml y theme1.xml: estilos, colores y tema. No copia datos,
nombres, notas, rutas ni el logo (eso entra en la app al importar el Excel).

Uso: python3 tools/build_template.py RUTA/AL/EXCEL.xlsx
"""
import json
import sys
import zipfile
from pathlib import Path

PARTS = ['xl/styles.xml', 'xl/theme/theme1.xml']


def main(src):
    out = {}
    with zipfile.ZipFile(src) as z:
        for part in PARTS:
            out[part] = z.read(part).decode('utf-8')
    dest = Path(__file__).resolve().parent.parent / 'js' / 'xlsx-template.js'
    body = json.dumps(out, ensure_ascii=False, indent=0).replace('<', '\\u003c')
    dest.write_text(
        '// Generado por tools/build_template.py: formato del Excel original, sin datos.\n'
        f'export const TEMPLATE = {body};\n', encoding='utf-8')
    print(f'{dest} ({dest.stat().st_size} bytes)')


if __name__ == '__main__':
    main(sys.argv[1])
