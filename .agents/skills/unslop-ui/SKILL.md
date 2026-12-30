---
name: unslop-ui
description: Detecta y corrige los 50 hábitos que hacen que una interfaz parezca generada por IA, adaptado a PiruAdmin (Bootstrap 5.3, Pug, SCSS, Vanilla JS, Light/Dark mode y diseño plano sin sombras). Úsala al crear, revisar, rediseñar o limpiar cualquier vista en src/view/ o estilo en src/scss/, o cuando el usuario diga que una pantalla se ve genérica, recargada, desalineada, inconsistente o "hecha con IA".
---

# Unslop UI — PiruAdmin Bootstrap 5 Dashboard

Los 50 hábitos que hacen que una interfaz parezca generada por IA y cómo corregirlos dentro de **PiruAdmin** (Pug + Bootstrap 5.3 + SCSS + Vanilla JS + Rspack). Basado en la serie *"How to unslop your UI"* de gokhan (`x.com/gkurttech`), alineado con las reglas de diseño de `.agents/rules/`.

Si algo en la pantalla no aporta valor real, elimínalo. Mantén el resto consistente con el sistema de diseño plano y temático de PiruAdmin.

## Reglas base de PiruAdmin (prioridad obligatoria)

Antes de aplicar cualquier corrección, respeta siempre estas restricciones del proyecto (`.agents/rules/`):

- **Diseño plano sin sombras**: prohibido `box-shadow`, `.shadow`, `.shadow-sm`, `.shadow-lg`. Separa bloques con bordes o contraste de fondo (`bg-body`, `bg-body-secondary`, `bg-body-tertiary`).
- **Tarjetas `.card`**: no aplicar `.shadow`, `.rounded` ni `.border` sobre `.card`; dependen de sus estilos base en `src/scss/components/_card.scss`.
- **Espaciado vertical estricto**: prohibido `mb-4`, `mb-5` o superiores. Usa siempre `mb-3` para separar secciones y `g-3` en rejillas `.row`.
- **Light & Dark Mode obligatorio**: prohibido `.bg-light`, `.bg-dark`, `.text-dark`, `.table-light`, `.table-dark`. Usa variables de Bootstrap 5 (`var(--bs-*)` / `var(--#{$prefix}*)`) y utilidades temáticas (`.bg-body`, `.bg-body-secondary`, `.bg-body-tertiary`, `.text-body`, `.text-body-secondary`).
- **Iconografía unificada**: usa Bootstrap Icons (`<i class="bi bi-{nombre}"></i>`), cargados globalmente en `dashboard.pug` (salvo en páginas demo dedicadas a Feather, Font Awesome o Flag Icons).
- **Vistas de listado (CRUD)**: no usar `.card`. Usa contenedores independientes `.bg-body.p-3.rounded.mb-3` para filtros, tabla (`.table.table-hover.align-middle.table-sm.m-0`, `thead` sin fondo de color y `th.text-uppercase.fw-bold.text-nowrap`) y paginación `sticky-bottom`.
- **Botones de acción PiruAdmin**: en tablas (`btn-sm`), encabezados y barras `sticky-top`/`sticky-bottom` de formularios se usa `text-uppercase fw-bold text-nowrap` con icono `bi bi-...` a la izquierda (`me-1` / `me-2`). No eliminar estas mayúsculas donde la regla `piru-btn-action.md` las exige.

## Cómo ejecutar la auditoría

1. **Mira la vista compilada antes de tocar código.** Levanta el proyecto (`pnpm run start` en `http://localhost:8989`) o compila con `pnpm run dev` y revisa las vistas afectadas en móvil (`375px`), tablet (`768px`) y escritorio (`1280px+`), tanto en **Light** como en **Dark** (`data-bs-theme`). Incluye estados vacíos, búsquedas sin resultados, textos largos y formularios con errores.
2. **Mide, no calcules a ojo.** Usa `getBoundingClientRect()` para comprobar bordes izquierdos/derechos, `gap` entre columnas y radios de esquina.
3. **Recorre los cinco grupos en orden.** Eliminar va primero, para no alinear elementos que luego vas a borrar.
4. **Segunda pasada solo para eliminar.** Con las primeras correcciones aplicadas, pregúntate por cada elemento restante: ¿alguien lo echaría de menos? Si no, quítalo.
5. **Verifica de nuevo** en los mismos anchos y en Light/Dark mode. Quitar texto visible nunca debe eliminar el nombre accesible (`aria-label`, `title`, `visually-hidden`) de un control. Compila con `pnpm run dev` (o `pnpm run build`) para asegurar cero errores en Pug/SCSS.
6. **Reporta** qué cambió por archivo `.pug`/`.scss` y qué se dejó intacto a propósito.

**Lo que pidió el usuario siempre gana.** Si eligió un color, layout, texto o componente concreto, consérvalo y menciona el conflicto sin sobrescribirlo. Nunca elimines información o funcionalidad útil solo por simplificar; si una mejora implica quitar algo, propónselo primero.

## 1. Decoración

| # | Señal de UI genérica | Qué hacer en PiruAdmin | Cuándo dejarlo |
| --- | --- | --- | --- |
| 1 | Franja de color en el borde izquierdo de filas o tarjetas (`border-start border-4`) | Quítala. Separa con `mb-3` o contraste `bg-body-tertiary` | El color identifica una categoría real (ej. eventos de FullCalendar) |
| 2 | Gradientes, brillos o sombras de color en tarjetas, textos o botones | Color plano sólido sin `box-shadow` ni `.bg-gradient` | Es una máscara sutil para indicar scroll horizontal |
| 3 | Emojis usados como iconos de interfaz | Reemplaza por `<i class="bi bi-..."></i>` con tamaño consistente | El emoji es parte del contenido escrito por el usuario |
| 4 | Icono de destellos (`bi-stars`, `✨`) en cualquier función de IA | Nombra la acción claramente con palabras, sin icono decorativo | Nunca |
| 5 | Puntos parpadeantes "en vivo" en datos estáticos | Muéstralo solo si refleja un estado conectado real | Refleja telemetría o presencia que se actualiza de verdad |
| 6 | Colores distintos en iconos, badges o subtítulos solo para "dar variedad" | Neutro por defecto (`text-body-secondary`). El color indica estado real: activo, alerta, error | El color en sí mismo es el dato (ej. página `pages/colors.pug` o paleta) |
| 7 | Cajas dentro de cajas (`.card` dentro de `.card`, bordes redundantes) | Agrupa con espacio (`mb-3`, `g-3`) y encabezados. Máximo un `<hr class="my-2">` | Tablas densas que requieren líneas horizontales |
| 8 | Ilustraciones genéricas o placeholders SVG donde va una foto | Usa fotos reales de `src/img/demos/` o un estado vacío limpio que invite a subir imagen | Nunca inventar una foto falsa de un dato real |
| 9 | Flecha decorativa después del texto en botones (`Ver más →`) | Solo el texto (o icono `bi` a la izquierda según `piru-btn-action.md`) | Chevron en fila expandible o `bi-box-arrow-up-right` en enlaces externos |
| 10 | Fondos con cuadrículas o puntos detrás de un hero o página | Fondo plano temático (`bg-body` / `bg-body-tertiary`) | Es un lienzo de dibujo o una gráfica (Chart.js / ApexCharts) |
| 11 | Números `01`, `02`, `03` junto a tarjetas que no tienen orden | Elimina los números | Son pasos reales que deben ejecutarse en ese orden |
| 12 | Páginas beige (`#F4F1EA`), títulos serif y botón terracota genérico | Usa la paleta y variables de PiruAdmin (`src/scss/base/_variables.scss`) | El usuario solicitó expresamente esa estética |
| 13 | Fuentes o iconos externos cargados sin relación con el proyecto | Usa las fuentes `@fontsource-variable/*` y Bootstrap Icons del proyecto | Páginas demo dedicadas a mostrar Feather, Font Awesome o Flag Icons |

## 2. Textos y Copy

| # | Señal de UI genérica | Qué hacer en PiruAdmin | Cuándo dejarlo |
| --- | --- | --- | --- |
| 14 | Subtítulo debajo de cada título o campo que repite el label | Elimínalo | Aclara un formato o regla que los usuarios suelen fallar |
| 15 | Eslóganes vacíos como títulos ("Espacio para respirar") | Nombra el módulo directamente: Usuarios, Facturación, Archivos | Titulares de landing (`index.pug`), e incluso ahí sé directo |
| 16 | Palabras infladas: *supercharge, elevate, seamless, effortless, cutting-edge, potencia al máximo* | Describe qué hace en una frase concreta y termina | Nunca |
| 17 | Píldora pequeña o texto en mayúsculas espaciadas encima de cada título | Elimínala | Nunca (no confundir con botones `piru-btn-action.md` ni `th` de tablas) |
| 18 | Botones genéricos: `Submit`, `OK`, `Confirm`, `Enviar` | Verbo + objeto: `Guardar Producto`, `Crear Usuario`, `Enviar Invitación` | `Cancelar` y `Cerrar` ya son claros |
| 19 | Signos decorativos (`¶`, `§`, `—`, `...` por estilo) | Puntuación normal o dos frases | Rangos (`10–20`) o signos negativos |
| 20 | Estadísticas inventadas sin respaldo ("6,836+ clientes felices") | Muestra contenido real o datos de demo coherentes con la tabla/gráfica | El dato proviene de métricas reales o consistentes en la vista |
| 21 | Fechas, monedas o unidades con formatos mezclados en la misma pantalla | Un solo formato consistente en toda la vista (ej. `12 Ene 2026`, `\$1,250.00`) | Es una cita literal |
| 22 | Errores vagos: `"Oops! Algo salió mal"` | Di qué falló, marca el campo (`is-invalid` + `.invalid-feedback`) y ofrece salida | Si la causa es desconocida, indica qué está a salvo ("No se guardó; tus cambios siguen aquí") |
| 23 | Jerga técnica del sistema en pantalla (`ERR_502`, `"Iniciar sincronización"`) | Lenguaje humano del dominio ("Actualizar datos", "Sin conexión") | Vistas técnicas o de desarrolladores donde el término es el esperado |
| 24 | Saludos genéricos (`"¡Buenos días, Sam!"`) con texto de relleno | Empieza directamente con el contenido y un encabezado útil | Nunca |

## 3. Jerarquía

| # | Señal de UI genérica | Qué hacer en PiruAdmin | Cuándo dejarlo |
| --- | --- | --- | --- |
| 25 | Varios botones rellenos (`btn-primary`, `btn-success`, `btn-warning`) compitiendo | Un solo `btn-primary` para la acción principal; el resto `btn-outline-*` | — |
| 26 | Badge de estado en absolutamente todas las filas cuando todas están "Normal" | Resalta con badge solo las excepciones o estados que requieren acción | Tablas operativas donde el estado se escanea constantemente |
| 27 | Un tamaño de fuente distinto para cada elemento | Usa 3 o 4 niveles de la escala de Bootstrap (`h4`, `h6`, texto base, `.small`); varía con `fw-semibold` y `text-body-secondary` | Inputs en móvil mínimo `16px` para evitar zoom en iOS |
| 28 | Tarjetas KPI, filtros y metadatos que nadie pidió antes del contenido principal | Segunda pasada: recorta hasta que el contenido principal sea lo primero | Filtros que realmente se usan para buscar en la tabla |
| 29 | Controles inconsistentes para la misma tarea (un switch, luego checkbox, luego select) | Un mismo componente Bootstrap para un mismo tipo de opción | Las opciones tienen semántica realmente distinta |
| 30 | Controles mal ubicados (ej. botón Guardar lejos del formulario o total lejos de Pagar) | Ubica acciones en barras `sticky-bottom` o junto al bloque que modifican | — |
| 31 | Pantalla plana de texto uniforme sin punto focal | Un ancla visual real: la tabla principal, gráfica o cifra clave | Listados puros, configuraciones y formularios largos |
| 32 | Caja de "Acciones rápidas" lejos de los registros que afecta | Pon las acciones en la celda `<td class="text-end pe-3 text-nowrap">` de cada fila | Acciones masivas o globales de toda la página |
| 33 | Lista larga de marcas conocidas con botones "Conectar" repetidos | Cuadrícula limpia con logos oficiales clicables y texto accesible (`aria-label`/tooltip) | Si el logo no es reconocible, muestra el nombre junto al logo |

## 4. Alineación y Espaciado

| # | Señal de UI genérica | Qué hacer en PiruAdmin | Cuándo dejarlo |
| --- | --- | --- | --- |
| 34 | Bordes izquierdos, anchos de inputs o botones desfasados entre `1px` y `8px` | Alinea columnas y controles al mismo borde izquierdo/derecho (`0px` de desfase) | — |
| 35 | Ancho del contenido cambiando entre páginas del dashboard | Mantén el mismo contenedor y márgenes del layout `dashboard.pug` | — |
| 36 | Espaciados arbitrarios (`mb-4`, `mb-5`, `p-2` mezclado con `p-4`) | Usa estrictamente `mb-3`, `g-3`, `p-3` y `gap-2`/`gap-1` según las reglas de PiruAdmin | — |
| 37 | Pantallas que parecen de apps distintas (títulos centrados en una, izquierda en otra) | Misma posición de título, breadcrumbs, filtros y botones en todas las vistas | Páginas centradas intencionales (`auth/*`, `error/*`) |
| 38 | Números alineados a la izquierda en tablas (decimales desordenados) | Usa `text-end` y `font-variant-numeric: tabular-nums` con los mismos decimales | Códigos o identificadores (SKU, teléfono, ID de orden) |
| 39 | Tarjetas con esquinas redondeadas que contienen elementos con radios incongruentes | Radio interior = radio exterior menos el padding/gap entre ambos | Si el gap supera el radio exterior, usa un radio pequeño uniforme |
| 40 | Datos encadenados en una sola línea con `·`, `\|` o `/` | Da a cada dato su columna o línea; pon el valor comparable (precio/total) a la derecha | Breadcrumbs, fechas y fracciones |
| 41 | Texto comprimido en una tira estrecha por un control ancho al lado | Usa `flex-wrap`, reduce el control (`form-select w-auto`) o muévelo abajo en móvil | — |
| 42 | Mismo espacio entre un label y su campo que entre campos distintos | Tres niveles: pequeño dentro del par (`mb-1`), medio entre campos (`mb-3`/`g-3`), mayor entre secciones | — |

Revisa causas frecuentes en Bootstrap/Pug: wrappers vacíos que participan en `gap`, `min-height` fijos innecesarios, padding duplicado entre `.card-body` y contenedores hijos, o clases `.border`/`.rounded` añadidas sobre `.card`.

## 5. Comportamiento

| # | Señal de UI genérica | Qué hacer en PiruAdmin | Cuándo dejarlo |
| --- | --- | --- | --- |
| 43 | Solo un pequeño enlace "Ver" es clicable en una tarjeta o fila | Haz clicable la fila/tarjeta completa manteniendo funcionales los botones internos (`e.target.closest('button, a')`) | — |
| 44 | Filas o tarjetas clicables sin feedback al pasar el cursor | Usa `.table-hover` o un hover sutil dentro de `@media (hover: hover)` | — |
| 45 | Un modal de Bootstrap que abre otro modal encima | Resuelve el paso dentro del mismo modal. Para acciones riesgosas usa confirmación inline o deshacer | — |
| 46 | Saltos de layout (CLS) al cargar imágenes, iconos o mensajes | Reserva dimensiones (`width`/`height`, `.ratio`, `min-height`) cuando el elemento siempre aparece | Si el mensaje es condicional y suele no existir, no reserves espacio |
| 47 | Spinner -> bloques -> contenido, o "Sin datos" antes de terminar de cargar | Un solo estado de carga acorde a la forma del contenido; muestra estado vacío solo al finalizar | — |
| 48 | Toast `"¡Éxito!"` (`Toastify` / `SweetAlert2`) por algo que el usuario acaba de ver cambiar | No muestres toast redundante; el cambio visual en pantalla ya es la confirmación | El resultado está fuera de vista, falló o permite deshacer |
| 49 | Todas las secciones haciendo fade-in o slide-in al hacer scroll | Muestra el contenido de inmediato | Animaciones que responden directamente a una acción del usuario |
| 50 | Filtros, búsquedas y pestañas que se pierden al recargar | Sincroniza estado con `URLSearchParams` y `history.replaceState` para que funcione recargar y el botón Atrás | Nunca metas datos privados o sensibles en la URL |

En contenedores con scroll (`src/scss/`), procura barras discretas que no desplacen el contenido (`scrollbar-width: thin`, `scrollbar-gutter: stable`).

## Búsquedas rápidas en PiruAdmin

Puntos de partida en `src/view/` y `src/scss/` (comprueba cada resultado visualmente antes de cambiarlo):

| Qué buscar | Patrón de búsqueda en `src/` |
| --- | --- |
| Sombras prohibidas | `box-shadow`, `\.shadow`, `shadow-sm`, `shadow-lg` |
| Márgenes excesivos | `mb-4`, `mb-5`, `mb-6` |
| Clases no compatibles con Dark Mode | `bg-light`, `bg-dark`, `text-dark`, `table-light`, `table-dark` |
| Utilidades prohibidas en `.card` | `\.card\.(border\|rounded\|shadow)` |
| Franjas decorativas | `border-start`, `border-left:`, `border-inline-start` |
| Gradientes y brillos | `linear-gradient`, `radial-gradient`, `bg-gradient`, `background-clip: text` |
| Emojis o símbolos como iconos | `[✓✕×★→✨•]` en `src/view/` |
| Separadores en texto | ` · `, ` \| `, `.join(' · ')` |
| Pasos falsos | `01`, `02`, `padStart(2` |
| Botones vagos | `>Submit<`, `>OK<`, `>Confirm<`, `\| Submit`, `\| OK` |
| Errores y saludos genéricos | `Something went wrong`, `Oops`, `Good morning`, `Welcome back` |
| Toasts innecesarios | `Toastify(`, `Swal.fire(`, `Success!`, `successfully` |
| Números sin alinear | `<td>` con precios/cantidades sin `text-end` ni `tabular-nums` |
| Variables SCSS rotas en `<style>` inline | `#\{\$prefix\}` dentro de archivos `.pug` (debe ser `--bs-*`) |
| Filtros no persistidos | `addEventListener("input"` en listados sin `URLSearchParams` |

## Formato de reporte

Al terminar una auditoría o limpieza, resume brevemente:

- **Corregido:** archivo/vista, qué estaba mal en pocas palabras y cómo quedó.
- **Intacto a propósito:** qué se conservó y por qué (regla de PiruAdmin, elección del usuario o significado funcional).
- **No verificado:** dispositivos reales o estados que no se pudieron comprobar.
