# App de control de formación de Pilotos a Distancia — Diseño

Fecha: 2026-12-20

## Para qué es

El responsable de formación de los Pilotos a Distancia (Servicio de Agentes del Medio
Natural) lleva hoy la formación en un Excel guardado en la oficina, que consultan varias
personas. Quiere:

- Consultar desde el móvil, esté donde esté, la formación de cada piloto, de forma muy
  visual y rápida: quién tiene algo caducado o a punto de caducar.
- Dar de alta pilotos, cambiar formaciones existentes y añadir otras desde el móvil.
- Al volver a la oficina, exportar un Excel **igual** al actual y sustituir con él el de
  la oficina, sin que los compañeros tengan que acostumbrarse a nada nuevo.

## Objetivos

1. Lista de pilotos con semáforo por certificado y contadores de caducados / próximos.
2. Ficha de piloto editable: fechas con el calendario del móvil, nota por formación.
3. Alta de pilotos y de tipos de formación nuevos.
4. Gestión también de la hoja "Formación ACU y ACA".
5. Exportar un .xlsx con el mismo aspecto y estructura que el original.
6. Importar el .xlsx de la oficina (carga inicial y para ponerse al día).

## No objetivos

- Sincronizar entre dispositivos o con el Excel de la oficina automáticamente.
- Varios usuarios editando a la vez.
- Avisos automáticos (notificaciones push, correos).

## Anti-objetivos (fracaso aunque "funcione")

- Que el Excel exportado se vea o se organice distinto y los compañeros lo noten.
- Perder cambios hechos en el móvil (p. ej. porque el navegador borre los datos).
- Que los datos personales de los agentes queden publicados en internet: el código de
  la app es público (está alojado en una web), los datos **nunca** van en el código.

## Restricciones

- Los datos viven **solo en el teléfono** (decisión del usuario). Nada sale del móvil
  salvo el Excel que él exporta.
- Debe funcionar sin cobertura una vez instalada.
- Tiene que funcionar en iPhone y en Android.

## Enfoques considerados

1. **App dentro de Claude** (página privada en claude.ai con datos en la nube de
   Claude): sincroniza móvil y ordenador, pero exige sesión de Claude y conexión, y deja
   los datos del personal en un servicio externo. *Descartado por el usuario.*
2. **App web instalable, datos solo en el móvil** — *elegido por el usuario*. Funciona
   sin cobertura y los datos no salen del teléfono. A cambio, lo que no se exporte solo
   existe en ese móvil, y la app necesita estar alojada en una web.
3. **Power Apps / SharePoint sobre el Excel de la oficina**: editaría el Excel original
   directamente, sin exportar. No se puede construir desde aquí y depende de las
   licencias de la Junta. *Fuera de alcance.*

## Lo que ha decidido el usuario

- Enfoque 2: app solo en el móvil.
- Colores de fila: no significan nada salvo dos estados. Todas las filas van del mismo
  color (verde claro actual) excepto:
  - **Amarillo — "Sin títulos"**: se ha formado pero no ha mandado las titulaciones; no
    puede volar.
  - **Rojo — "Baja"**: ha causado baja por cualquier motivo; no puede volar.
- Formaciones nuevas: se pueden crear tipos de formación nuevos, que en el Excel salen
  como columna nueva al final de la tabla.
- Los pilotos nuevos se añaden al final de la tabla, como se hace ahora.

## Cómo es la app

### Datos de cada piloto (hoja "Formación Pilotos UAS")

Las columnas del Excel, en el mismo orden:

| Columna | Encabezado | Tipo en la app |
|---|---|---|
| A | Nombre y apellidos | texto |
| B | Columna1 (Unidad / Reserva 1 / Reserva 2 / vacío) | texto con sugerencias; en la app se llama "Unidad" |
| C | Caducidad A1/A3 | **caducidad** (semáforo) |
| D | Caducidad A2 | **caducidad** |
| E | Caducidad STS | **caducidad** |
| F | Caducidad Radiofonista | **caducidad** |
| G | Avisado para que renueve certificados (fecha aviso) | fecha |
| H | Habilitado STS | lista: SÍ / NO / SOLO TIENE TEÓRICO |
| I | Curso Matrice 350 RTK (ACRE) | fecha de realización |
| J | Refresco aptitudes prácticas y teóricas | fecha de realización |
| K | Curso ERP | fecha de realización |
| L… | formaciones nuevas | fecha de realización |

- Cualquier campo de fecha admite también un texto en lugar de fecha (hoy existe
  "Pendiente certificado" en el Matrice 350).
- Cada campo puede tener una **nota** (hoy hay 17 notas en la hoja de pilotos: "Solo
  STS01", "Falta certificado A2", "Jubilado"…). En el Excel se exportan como comentario
  de esa celda.
- **Estado** del piloto: Activo / Sin títulos (amarillo) / Baja (rojo). Al importar,
  se deduce del relleno de la fila: amarillo → Sin títulos, rojo → Baja, cualquier otro
  → Activo.

### Semáforo de caducidades (igual que el Excel)

- Rojo: fecha anterior a hoy (caducado).
- Amarillo: quedan 120 días o menos.
- Verde: vigente.
- Gris: sin fecha.

### Pantallas

- **Inicio (Pilotos)**: tres contadores arriba — caducados, caducan en ≤120 días, al
  día — contando solo pilotos que pueden volar (estado Activo). Buscador por nombre y
  filtros rápidos: Caducados, Próximos, Unidad/Reserva, Solo teórico, Sin títulos, Baja.
  Lista de tarjetas: nombre, unidad, etiqueta de estado si no es Activo, y cuatro
  "pastillas" de color (A1/A3, A2, STS, Radio) con días restantes o "caducado".
  Orden: el del Excel, con opción de ordenar por "más urgente primero".
- **Ficha del piloto**: todas las formaciones agrupadas en "Certificados" (C–F, con
  semáforo y días restantes), "Seguimiento" (aviso de renovación, habilitado STS) y
  "Cursos" (I en adelante). Tocar un campo abre el selector de fecha del móvil, con
  opción de escribir texto, borrar y añadir/editar nota. Cambio de estado y de unidad.
  Botón rápido "Avisado hoy" que pone la fecha de aviso de renovación a hoy.
  Eliminar piloto (con confirmación; se recomienda usar "Baja").
- **Botón "+"**: alta de piloto (nombre obligatorio; el resto opcional).
- **ACU y ACA**: lista de personas con sus formaciones ("Formación inicial funciones
  como Resp. Seg. Operacional" y las que se añadan), con nota por celda (hoy 8 notas:
  "Impartió la formación", "No era ACU/ACA pero asistió"…). Alta, edición, eliminación
  y nuevos tipos de formación (hasta las columnas libres C–E y más allá).
- **Ajustes / Datos**:
  - Importar Excel (elige el .xlsx del móvil, p. ej. desde OneDrive o del correo).
    Avisa de que sustituye lo que hay en la app.
  - Exportar Excel: genera `Control_formación_pilotos.xlsx` y abre el menú de compartir
    del móvil (correo, OneDrive, WhatsApp…) o lo descarga.
  - "Último exportado hace X días" y aviso visible en inicio si hay cambios sin
    exportar.
  - Nombre del autor de las notas (se toma del Excel importado; editable).
  - Crear / renombrar tipos de formación.

### Primera vez

La app se abre vacía y pide importar el Excel de la oficina. A partir de ahí trabaja con
sus datos guardados en el móvil.

### Excel exportado

Debe verse igual que el actual:

- Mismas dos hojas, mismos nombres, mismo orden.
- Hoja 1: tabla "Tabla1" con estilo azul medio 2, mismos encabezados (incluido
  "Columna1"), anchos de columna, alto de cabecera, fuentes, alineación centrada,
  formato de fecha, fila de encabezado inmovilizada, celda auxiliar AM1 "SOLO TIENE TEÓRICO",
  desplegable SÍ / NO / SOLO TIENE TEÓRICO en Habilitado STS, colores automáticos de
  caducidad (rojo / amarillo ≤120 días / verde) y el resaltado de "SOLO TIENE TEÓRICO".
  Rangos de tabla, desplegable y colores ajustados al número real de filas.
- Filas: verde claro, salvo amarillo (Sin títulos) y rojo (Baja).
- Comentarios en las celdas que tengan nota, con el mismo formato
  ("Autor:\nTexto").
- Hoja 2: cabecera con el logo y el título del servicio, celdas combinadas, filtro,
  bordes y formato igual que ahora.
- Diferencias aceptadas respecto al original: las filas que hoy tienen colores sin
  significado (verde oscuro, azul, lila) pasan a verde claro, y se eliminan reglas de
  formato condicional rotas (#REF!) que no tienen efecto visible.

### Dónde vive

- Alojada en GitHub Pages (gratis). El usuario necesita una cuenta de GitHub; se creará
  un repositorio público que solo contiene el código, sin datos.
- Se instala en la pantalla de inicio ("Añadir a pantalla de inicio"). En iPhone es
  necesario instalarla así para que Safari no borre los datos tras días sin uso.
- Funciona sin conexión (service worker). Pide al navegador almacenamiento persistente.

## Decisiones del constructor (marcadas como propuesta)

- Tecnología: HTML/CSS/JS sin servidor; datos en IndexedDB del navegador; lectura y
  escritura de .xlsx en el propio móvil con una librería incluida en la app (sin CDN,
  para funcionar sin conexión).
- El Excel se genera a partir de una copia vacía del original (estilos, tema, logo,
  tabla, formatos), sin nombres ni datos personales. El título de la hoja 2 y el autor
  de las notas se toman del Excel importado.
- Importación por encabezados: las columnas conocidas se asignan a su tipo; las
  desconocidas se tratan como "fecha de realización" para no perder nada.
- Validación: importar el Excel original y exportarlo sin cambios debe dar los mismos
  datos, notas y aspecto (comprobado abriéndolo y comparando celda a celda y
  visualmente).
