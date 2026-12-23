# Acelerads Real Estate.

Landing page de **Acelerads Real Estate**, el entrenamiento de Agencia T23 para generar prospectos y citas en proyectos inmobiliarios. Powered by AT23.

HTML, CSS y JavaScript vanilla, sin frameworks ni dependencias.

```
index.html          estructura y contenido (portada + 14 secciones)
styles.css          tokens, layout mobile first, animaciones
script.js           barra fija, aparición al scroll, conteo de cifras, formulario
assets/vendor/      menu.css y menu.js (menú plegable en móvil, del plugin taste-skill)
assets/fonts/       Gantari Thin y Bold (titulares)
assets/brand/       logo e isotipo oficiales de Acelerads y "powered by at23"
assets/img/         hero, cajas de cursos, instructor e ilustraciones isométricas
```

Para verla, abre `index.html` en el navegador (o sirve la carpeta con `python3 -m http.server`).

## Tipografía

| Uso | Fuente | Peso |
|---|---|---|
| Titulares | Gantari (local, `assets/fonts/`) | Thin 100 y Bold 700 mezclados; en MAYÚSCULAS, letter-spacing 0 y line-height 1 (cerrado, sin que choquen tildes) |
| Texto regular | Raleway (Google Fonts) | Light 300 |
| Acentos y resaltados | Raleway | Bold 700 (`<strong>`) |

Cada titular usa `<span class="l">` (Thin) y `<span class="b">` (Bold) dentro de un `.display`. Para cambiar qué palabra va en Bold, mueve el texto entre esos spans.

## Diseño

Dirección de arte "salón" (generada con el plugin taste-skill): página blanca, obras a dos escalas y bandas negras que cambian el ritmo a mitad de la página.

- **Portada:** la caja del curso pequeña arriba a la derecha, el edificio grande abajo a la izquierda, el titular alineado a la caja y un índice lateral angosto. En móvil el índice se pliega en "Menú".
- **Barra fija:** aparece al dejar la portada, con el logo (vuelve al inicio), las secciones y "Solicita informes".
- **Secciones:** rejilla de 6 columnas (`.ts-flow > .piece`). Cada sección acomoda `heading`, `context`, `work`, `other`, `records` y `action` con `grid-template-areas`; en móvil todo pasa a una columna.
- **Bandas negras (`.band`):** Razones, Meta Business Partner y el formulario final.
- **Tarjetas "Para quién":** al pasar el cursor se vuelven amarillas con glow dorado (pedido expreso).

Tokens en `:root` (inicio de `styles.css`):

- `--yellow #FFDA00`: amarillo Acelerads. Botón principal, íconos sobre negro, detalles.
- `--ink #0A0A0A`: negro de la marca (texto y bandas).
- `--paper #FFFFFF` y `--soft #F4F3EE`: fondo de página y superficies (tarjetas, campos).

## Logo e isotipo

Convertidos a SVG desde los PDF oficiales (`2502 - AcelerAds/Logo/PDF`), con sus colores exactos (`#FFDA00` y `#F9F9F9` / `#161616`):

- `acelerads-logo-color-claro.svg`: Logo I (para fondo claro). Portada y barra fija.
- `acelerads-logo.svg`: Logo II (para fondo oscuro). Footer.
- `acelerads-isotipo.svg`: Symbol II. Favicon y refuerzo de marca:
  - marca de agua grande y recortada (`.brand-iso`, opacidad 8 %) en Meta Business Partner y en el formulario final;
  - sello de la garantía (`.guarantee img`).

## Contenido

Todo el copy sale de [acelerads.com](https://acelerads.com/), reescrito en corto. Sin precios, testimonios ni número de alumnos inventados.

## Pendientes

- **Video de presentación.** La sección tiene un placeholder (`.video`). Cuando exista la URL, cambia el `div.video` por un `<iframe>` o `<video>` con la misma clase.
- **Formulario → CRM.** Valida en el navegador y muestra la confirmación, pero **todavía no envía datos**. Edita `sendLead(data)` en `script.js` (hay un ejemplo de `fetch`). Recibe `{ nombre, whatsapp, email, rol, duda, origen: 'landing-acelerads', fecha }`. Las opciones de “Rol” se definieron a partir de los perfiles de “¿Para quién es?”; ajústalas si el CRM usa otras.
- **Ecosistema AT23.** Las cajas de Asesor Digital, Estrategia de Comercialización Inmobiliaria y CRM para el Sector Inmobiliario se presentan como “más entrenamientos”, sin decir si están incluidos en la compra. Si son bonos, cambiar el texto y el titular de esa sección.
- **Logos de clientes.** acelerads.com muestra “Empresas y desarrolladores que hemos aplicado estas estrategias”; no se incluyó porque faltan los logos.
- **Open Graph.** Falta la imagen para compartir en redes.

## Accesibilidad y movimiento

- HTML semántico, enlace “Saltar al contenido”, foco visible y FAQ/temario con `<details>` nativo.
- Errores del formulario anunciados con `aria-live` y `aria-invalid`; al confirmar, el foco pasa al mensaje de éxito.
- Con `prefers-reduced-motion` se desactivan la aparición al scroll, el conteo de cifras y la animación de la barra.
