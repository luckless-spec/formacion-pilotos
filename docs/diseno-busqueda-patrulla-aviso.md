# Búsqueda, patrulla y aviso de renovación

Cambio pequeño sobre la app ya publicada (ver `diseno.md`).

## Qué pide el coordinador y por qué

1. **Buscar a cualquier piloto** sin elegir antes su grupo (caducado, próximo, al día) ni su
   estado de títulos: quiere abrir la ficha de quien le interese en un momento dado.
2. **Marcar la patrulla de la Unidad de Drones**: Badajoz 1, Badajoz 2, Badajoz 3, Cáceres 1,
   Cáceres 2, Cáceres 3 o Reserva.
3. **Quitar el aviso de renovación** («Avisado para que renueve certificados (fecha aviso)»)
   cuando el piloto avisado ha renovado todas sus titulaciones.

## Decisiones

- **La patrulla va en la columna B del Excel** («Columna1»), donde hoy pone «Unidad»,
  «Reserva 1» o «Reserva 2». Decisión del coordinador. Vacía = no pertenece a la Unidad.
  El Excel no cambia de forma: ni columnas nuevas ni encabezados nuevos.
- **Valores antiguos** (decisión mía): «Unidad» se muestra como «Unidad, falta la patrulla»
  hasta que se elija una. «Reserva 1», «Reserva 2» o cualquier otro texto se conservan tal cual
  y salen como opción marcada en el selector hasta que se cambien. La app no reescribe nada
  al importar.
- **Buscar** (decisión mía): el buscador pasa a ser lo primero de la lista. Con texto escrito
  busca en todos los pilotos (también Baja y Sin títulos) por nombre y patrulla, sin tildes ni
  mayúsculas, con las palabras en cualquier orden. Al escribir se quitan el grupo y el filtro
  pulsados; al pulsar un grupo o un filtro se vacía el buscador. Así nunca se combinan sin
  que se vea.
- **Aviso** (decisión mía, explicada al coordinador): al guardar o vaciar una caducidad, si el
  piloto tiene fecha de aviso y todas las caducidades que tiene con fecha están «al día»
  (más de 120 días), se borra la fecha de aviso y un mensaje lo dice. Las casillas vacías no
  cuentan; un texto en una caducidad impide borrar el aviso (no se puede juzgar). La nota de la
  casilla, si la hay, se conserva. No se aplica al importar.

## Fuera de alcance

Búsqueda en la pestaña ACU y ACA; lista desplegable de patrullas dentro del Excel; cambiar el
encabezado «Columna1».

## Enfoques

Solo había una forma sensata: los tres cambios usan piezas que ya existen (filtro de la lista,
campo `unit` del piloto que ya se exporta a la columna B, guardado de campos de la ficha).
La única alternativa real —patrulla en una columna nueva— la descartó el coordinador.
