# Formación Pilotos UAS

App para el móvil que lleva el control de la formación de los Pilotos a Distancia y de los
responsables ACU y ACA. Importa el Excel de la oficina, permite consultarlo y modificarlo
desde cualquier sitio (también sin cobertura) y exporta un Excel con el mismo formato para
sustituir el de la oficina.

**Los datos se guardan solo en el móvil.** Esta web contiene únicamente la app: ningún
nombre ni dato de los agentes. Los datos entran en el móvil al importar el Excel y no se
envían a ningún sitio.

## Instalarla

Abre <https://luckless-spec.github.io/formacion-pilotos/> en el móvil y añádela a la
pantalla de inicio:

- **iPhone (Safari):** botón Compartir, *Añadir a pantalla de inicio*. Ábrela siempre desde
  ese icono: así Safari no borra los datos aunque pases días sin usarla.
- **Android (Chrome):** menú ⋮, *Instalar aplicación* (o *Añadir a pantalla de inicio*).

## Primera vez

1. Ten a mano el Excel de la oficina en el móvil (por correo, OneDrive o Archivos).
2. Abre la app y pulsa **Importar Excel**.
3. Elige el archivo. La app carga los pilotos, las personas ACU/ACA y las notas.

## Uso diario

- **Buscar:** escribe en el buscador de arriba parte del nombre o la patrulla, sin tildes y
  en cualquier orden. Busca siempre entre todos los pilotos, también los de Baja y Sin
  títulos, aunque tuvieras pulsado un contador o un filtro.
- **Pilotos:** debajo, cuántos tienen algún certificado caducado, cuántos caducan en 120 días
  o menos y cuántos están al día (solo cuentan los que pueden volar). Toca un contador para
  ver solo esos pilotos.
- **Ordenar:** encima de la lista elige *Como en el Excel*, *Alfabético (A-Z)* (por el nombre
  tal como está escrito) o *Más urgente primero*. La app recuerda tu elección.
- Toca un piloto para ver su ficha. Toca cualquier formación para cambiar la fecha, escribir
  un texto en lugar de fecha o añadir una nota (sale como comentario en el Excel).
- **Estado:** *Puede volar*, *Sin títulos* (se ha formado pero no ha mandado las
  titulaciones; fila amarilla en el Excel) o *Baja* (fila roja).
- **Unidad de Drones:** en la ficha, toca *Patrulla* y elige Badajoz 1, 2 o 3, Cáceres 1, 2
  o 3, Reserva o No pertenece. Se guarda en la columna B del Excel. Sus integrantes llevan el
  logo de la Unidad en la lista y en la ficha. Solo hay una Reserva: «Reserva 1» o
  «Reserva 2» del Excel pasan a «Reserva». Quien solo tiene «Unidad» sale como *Unidad, falta
  la patrulla* hasta que le elijas una. El filtro *Unidad de Drones* los agrupa por patrulla,
  de Badajoz 1 a Reserva; los que no tienen patrulla, al final.
- **Aviso de renovación:** *Avisado hoy* pone la fecha de hoy. Cuando ese piloto renueva y
  todas las caducidades que tiene quedan al día (más de 120 días), la app quita sola la fecha
  de aviso al guardar la última y te lo dice con un mensaje.
- **+** añade un piloto al final de la tabla.
- **Datos, Añadir formación** crea una formación nueva: en el Excel sale como una columna más
  al final de la tabla.

Cuando hay una versión nueva de la app, el móvil la descarga la próxima vez que la abres con
cobertura y la usa a partir de la siguiente. Si no ves los cambios, ciérrala del todo y vuelve
a abrirla. Tus datos no se tocan.

## Llevar los cambios a la oficina

1. En **Datos**, pulsa **Exportar Excel**. En el móvil se abre el menú de compartir: guárdalo
   en OneDrive o Archivos, o envíatelo por correo.
2. En la oficina, sustituye el Excel guardado por el exportado (mismo nombre:
   `Control_formación_pilotos.xlsx`).

Si alguien ha cambiado el Excel de la oficina mientras estabas fuera, sus cambios se perderían
al sustituirlo: en ese caso importa primero el de la oficina en la app y vuelve a hacer tus
cambios.

La app avisa con una franja amarilla cuando hay cambios sin exportar. Exportar también sirve
de copia de seguridad.

## Qué cambia en el Excel exportado

Es igual que el original (hojas, tabla, encabezados, anchos, desplegable de *Habilitado STS*,
colores automáticos de caducidad, notas, logo), con dos diferencias buscadas:

- Todas las filas van en verde claro salvo las amarillas (Sin títulos) y las rojas (Baja).
- Se quitan unas reglas de formato condicional rotas (#REF!) que no tenían efecto.

## Para desarrollo

- App estática: `index.html`, `css/`, `js/`. Sin compilación. Se sirve tal cual (GitHub Pages).
- `js/xlsx-read.js` importa, `js/xlsx-write.js` exporta. `js/xlsx-template.js` contiene solo
  los estilos y el tema del Excel original; se regenera con
  `python3 tools/build_template.py RUTA/AL/EXCEL.xlsx`.
- Tests: `npm install`, `npm test` y `npm run e2e` (Playwright + Chromium).
  Con `FIXTURE_XLSX=/ruta/al/Excel.xlsx` se ejecutan además las pruebas con el Excel real,
  que **nunca** debe subirse al repositorio.
- Al cambiar cualquier fichero de la app, sube `VERSION` en `sw.js` para que los móviles
  se actualicen.
- Tipografía Barlow (SIL Open Font License, ver `fonts/OFL.txt`). JSZip (licencia MIT).
