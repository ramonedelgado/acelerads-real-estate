# Acelerads Real Estate.

> **Rama `propuesta-unosuite`.** Propuesta alternativa inspirada en la composición de
> UnoSuite: contenedor de 1240 px, secciones de 140 px, titular a la izquierda (columnas
> 1.7 : 1) y la persona recortada (`assets/img/hero-persona.png`, recortada con Vision de
> macOS desde `foto-hero-ejecutivo.jpg`) sobre la ciudad nocturna (`foto-skyline.jpg`
> oscurecida). Secciones blancas y gris claro, un bloque negro de urgencia y acentos amarillos.
> El JS de esta rama solo maneja nav, apariciones, el panel de 5 pasos y el formulario.
> Las tablas de animación de abajo describen la versión de `main`.

Landing page de **Acelerads Real Estate**, el entrenamiento de Agencia T23 para generar prospectos y citas en proyectos inmobiliarios. Powered by AT23.

HTML, CSS y JavaScript vanilla, sin frameworks ni dependencias.

```
index.html          estructura y contenido (hero + 16 secciones)
styles.css          tokens, layout mobile first, vidrio, animaciones
script.js           barra y menú, parallax, animaciones de scroll, carrusel, formulario
assets/fonts/       Gantari Thin y Bold (titulares)
assets/brand/       logo e isotipo oficiales de Acelerads y "powered by at23"
assets/img/         fotos de fondo (foto-*.jpg), cajas de cursos, instructor e ilustraciones isométricas (de reserva)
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

Inspirado en la jerarquía y el movimiento de agrobexdeweloper.pl, con los colores y la tipografía de Acelerads:

- **Fotografía a sangre** con degradado oscuro (hero, video, razones, formulario) y **tarjetas de vidrio esmerilado** (`.glass`, `.glass--light`).
- **Secciones** alternan `.paper` (`#F4F3EE`) e `.ink` (`#0A0A0A`); cada una abre con un `.divider` (línea, isotipo y etiqueta).
- **Barra flotante** con botón “Menú” que abre un panel a pantalla completa; se oculta al bajar y vuelve al subir. Franja superior con hora de CDMX.
- **Razones:** foto fija de fondo (`position: sticky`) con tarjetas de vidrio escalonadas que pasan encima.
- **Urgencia:** imagen fija con esquinas y pasos que se activan al llegar al centro de la pantalla.
- **Para quién:** carrusel horizontal con barra de progreso y flechas; las tarjetas se vuelven amarillas con glow dorado al pasar el cursor.

Animaciones (todas en `script.js`, un solo bucle con `requestAnimationFrame`):

| Atributo | Efecto |
|---|---|
| `data-parallax="0.2"` | La imagen se desplaza más lento que la página dentro de su marco |
| `data-float="0.15"` | El elemento flota libremente al hacer scroll |
| `data-lines` | Cada palabra del titular sube desde una máscara |
| `data-fill` | El texto se ilumina palabra por palabra según el scroll |
| `data-drift` | Fila de la marquesina de tipos de propiedad que se mueve con el scroll |
| `.reveal` | Aparición con desplazamiento suave |

Tokens en `:root`: `--yellow #FFDA00`, `--ink #0A0A0A`, `--paper #F4F3EE`, `--side` (margen lateral), `--pad` (ritmo vertical), `--r` (radio).

### Fotos

| Archivo | Sección |
|---|---|
| `foto-hero-ejecutivo.jpg` | Hero (el lado derecho queda libre para la persona) |
| `foto-skyline.jpg` | Sin uso por ahora |
| `foto-ejecutivo-tablet.jpg` | Entrenamiento premium |
| `foto-oficina-tablet.jpg` | Banda del video |
| `foto-mapa-datos.jpg` | Razones (fondo fijo) |
| `foto-corredor.jpg` | Lo que vas a lograr |
| `foto-perfil-digital.jpg` | Urgencia |
| `foto-ciudad-datos.jpg` | Formulario final |

Las ilustraciones isométricas (`ilus-*.png`) quedan en `assets/img/` pero ya no se usan en la página.

## Logo e isotipo

Convertidos a SVG desde los PDF oficiales (`2502 - AcelerAds/Logo/PDF`), con sus colores exactos (`#FFDA00` y `#F9F9F9` / `#161616`):

- `acelerads-logo.svg`: Logo II (para fondo oscuro). Se usa en la barra y el footer.
- `acelerads-logo-color-claro.svg`: Logo I (para fondo claro). De reserva.
- `acelerads-isotipo.svg`: Symbol II. Favicon y refuerzo de marca:
  - marca de agua grande (`.brand-iso`, opacidad 7 %) en Meta Business Partner;
  - marca de cada separador de sección (`.divider`);
  - sello de la garantía (`.guarantee__seal`).

## Contenido

Todo el copy sale de [acelerads.com](https://acelerads.com/), reescrito en corto. Sin precios, testimonios ni número de alumnos inventados.

## Pendientes

- **Video de presentación.** La banda `.vband` tiene un botón de reproducción de muestra (`.vband__play`). Cuando exista la URL, conviértelo en un botón que abra el video o reemplaza la foto por un `<video>`.
- **Formulario → CRM.** Valida en el navegador y muestra la confirmación, pero **todavía no envía datos**. Edita `sendLead(data)` en `script.js` (hay un ejemplo de `fetch`). Recibe `{ nombre, whatsapp, email, rol, duda, origen: 'landing-acelerads', fecha }`. Las opciones de “Rol” se definieron a partir de los perfiles de “¿Para quién es?”; ajústalas si el CRM usa otras.
- **Ecosistema AT23.** Las cajas de Asesor Digital, Estrategia de Comercialización Inmobiliaria y CRM para el Sector Inmobiliario se presentan como “más entrenamientos”, sin decir si están incluidos en la compra. Si son bonos, cambiar el eyebrow y el titular de esa sección.
- **Logos de clientes.** acelerads.com muestra “Empresas y desarrolladores que hemos aplicado estas estrategias”; no se incluyó porque faltan los logos.
- **Open Graph.** Falta la imagen para compartir en redes.

## Accesibilidad y movimiento

- HTML semántico, enlace “Saltar al contenido”, foco visible y FAQ/temario con `<details>` nativo.
- Errores del formulario anunciados con `aria-live` y `aria-invalid`; al confirmar, el foco pasa al mensaje de éxito.
- Con `prefers-reduced-motion` se desactivan parallax, máscaras de titulares, texto que se ilumina, marquesina, aparición al scroll y conteo de cifras: todo se muestra de inmediato.
- El menú se cierra con Escape y al elegir una sección.
