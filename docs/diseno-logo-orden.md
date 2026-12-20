# Logo de la Unidad de Drones, Reserva única y orden de la lista

Cambio pequeño sobre `diseno-busqueda-patrulla-aviso.md`. Aprobado por el coordinador al
enviar el logo.

## Qué pide y por qué

1. Ver de un vistazo quién es de la Unidad de Drones: su **logo** en la tarjeta de la lista y
   en la ficha.
2. **Solo existe «Reserva»**: «Reserva 1» y «Reserva 2» del Excel son la misma reserva.
3. **Ordenar por nombre y apellidos** alfabéticamente.
4. Con el filtro **Unidad de Drones**, ver a los pilotos **por patrulla**, de Badajoz 1 a Reserva.

## Decisiones

- **Logo** (imagen enviada por el coordinador): recortado al círculo con fondo transparente,
  `icons/unidad-drones.png` (192 px). En la tarjeta, pequeño delante de la patrulla; en la
  ficha, junto al nombre. Sale en todo integrante (columna B no vacía), tenga patrulla o no.
  Queda en el repositorio público con el código; el coordinador lo sabe.
- **Reserva**: «Reserva» seguida o no de un número pasa a «Reserva». Una patrulla escrita de
  otra forma (mayúsculas, sin tilde) pasa a su grafía oficial. Se aplica al importar y a los
  datos que ya hay en el móvil al abrir la app. Otros textos («Unidad») se conservan.
- **Orden** (decisión mía): selector con *Como en el Excel*, *Alfabético (A-Z)* y *Más urgente
  primero*; se recuerda en el móvil. Alfabético = por el texto «Nombre y apellidos» tal cual
  (el Excel pone primero el nombre; separar apellidos no es fiable con nombres compuestos),
  en español, sin distinguir tildes ni mayúsculas.
- **Filtro Unidad de Drones** (decisión mía): grupos con título y número por patrulla en el
  orden oficial; dentro de cada grupo, el orden elegido. Los integrantes sin patrulla válida
  van al final, en «Falta la patrulla». No se muestran grupos vacíos.

## Enfoques

Una sola forma sensata: todo reutiliza el campo `unit`, la lista y el selector existentes.
