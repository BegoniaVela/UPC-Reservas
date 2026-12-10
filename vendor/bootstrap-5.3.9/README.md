# Bootstrap 5.3.9 local

Versión fija descargada de la distribución compilada oficial:
https://github.com/twbs/bootstrap/releases/download/v5.3.9/bootstrap-5.3.9-dist.zip

SHA-256 del ZIP: `13f7bb777406d87cfd4f34cf285aa586db085db526e1669594d0954c4b119259`.

- `bootstrap.min.js`: archivo oficial `js/bootstrap.min.js`, sin Popper. Solo se retiró la referencia final a su mapa de código fuente, que no se utiliza en este prototipo.
- `bootstrap-modal.css`: sección íntegra de Modal extraída de `css/bootstrap.css`, desde `.modal {` hasta antes de `.tooltip {`. Conserva el encabezado de licencia. No incluye Reboot, botones, grupos de botones ni utilidades globales para evitar conflictos con el diseño original.
- `LICENSE`: licencia MIT oficial de https://raw.githubusercontent.com/twbs/bootstrap/v5.3.9/LICENSE.

Los recursos se cargan únicamente en `reserva.html` y `mis-reservas.html`. Los ajustes visuales propios del modal están en `style.css`, limitados a `.miupc-modal`. No se requieren npm, compilación, Popper ni conexión a Internet para usar los modales.

Referencia del componente: https://getbootstrap.com/docs/5.3/components/modal/.
