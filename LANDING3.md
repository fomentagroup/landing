# Design package: /landing3 ("Bajando al mostrador")

Development-only, like `BRIEF.md`. The build consumes this file; every line of copy below ships verbatim (es-CR is the source; `en` is its translation in `messages/en.json`). Band ranges are starting points, validated by the flick test.

## 1. Brand premise

**El mostrador.** Loyalty already happens at the counter: the same face, the same order, "lo de siempre". Fomenta puts one QR on that counter, and every visit becomes a Stamp the customer carries in their phone, a card that cannot be lost, forgotten at home or washed with the clothes. The hero descends from the ceiling of a big, warm café down to its counter; the page then teaches the counter flow (scan, Sumar sello, reward) and sells one thing: reserving a place on the waitlist. The visitor plays the customer once, scanning the real QR on the counter and earning a Stamp.

Footage: one 6-second Kling 3.0 Pro shot between two nano-banana-pro frames (`review/landing3/`), a vertical crane descent from the wood-slat ceiling and brass pendants to eye level at the walnut and stone counter. Ending: counter across the lower third, cups left of centre, a clear acrylic stand with a blank white card right of centre (≈ 68% x, 65% y of the frame), the register at the right, baristas and a jade-green tile wall behind.

## 2. Palette (sampled from the footage: honed stone, cream wall, walnut, jade tile, brass)

```css
:root {
  --canvas: #f3f0ea; /* honed stone, the page ground */
  --panel: #fbf9f5; /* raised surfaces */
  --walnut: #241913; /* the one dark section and the static-hero ground */
  --accent: #0d6a4f; /* jade tile: the CTA, focus, earned Stamps */
  --accent-hover: #0a5640;
  --accent-muted: rgba(13, 106, 79, 0.14);
  --brass: #a8772b; /* fills only (the earned Stamp's ring, pendant glow), never text */
  --text-primary: #1c1814; /* 15.5:1 on canvas */
  --text-secondary: #5d544b; /* 6.5:1 on canvas */
  --on-walnut: #f3ede2; /* 14.7:1 on walnut */
  --on-walnut-2: #c9bba8; /* 9.1:1 on walnut */
}
```

Hero text sits over footage in cream (`#f6f1e8`) with walnut-tinted scrims (base colour `rgb(20,13,9)`).

## 3. Type trio

- Display: **Bricolage Grotesque**, 600 and 700, optical size on. Character without the SaaS look.
- Body: **Onest** 400 and 500 (already the product face, loaded by the layout).
- Labels: **IBM Plex Mono** 500, uppercase, small, tracked.

## 4. Band map (hero 460vh, scroll range 360vh)

| Band | Range        | Footage moment                                                                        | Copy (verbatim)                                                                                                                         | Entrance                                                  |
| ---- | ------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1    | 0.00 to 0.22 | High among the brass pendants, wood ceiling, daylight from the windows                | kicker "Fomenta · Lista de espera" / H1 "Cada visita, un sello." / "La tarjeta de sellos de tu negocio, en el celular de tus clientes." | drift-down (the camera is descending), one-time load ramp |
| 2    | 0.28 to 0.50 | The nearest pendant slides past the lens, its glow blooms, the jade tile wall appears | "Sin tarjetitas de papel." / "Nada que se pierda, se quede en la casa o se lave con la ropa."                                           | blur-to-sharp (the glow clearing)                         |
| 3    | 0.56 to 0.76 | The counter rises into view, baristas at work                                         | "Un QR en tu mostrador." / "Tu cliente lo escanea y tú tocas Sumar sello. Sin descargar ninguna app."                                   | approach-from-depth (arriving at the counter)             |
| 4    | 0.82 to 1.00 | At rest, eye level at the counter; the real QR fades onto the blank card              | kicker "Pruébalo" / "Escanea el QR del mostrador." / "Así lo vive tu cliente." / CTA "Reservar mi lugar" · "Cómo funciona"              | word-by-word rise into a staged settle                    |

Text lane: bands 1 to 3 sit on the left half (the windows and cream wall side is calmer than the tile wall), left-aligned; the centre stays clear for the descent. Band 4 sits upper left, away from the stand at the right.

## 5. The interactive moment (on the hero's ending frame, desktop and phone)

The real QR (an SVG drawn by the page, pointing at the waitlist anchor) sits on the blank card, mapped onto the frame with cover math. A soft jade pulse ring and the label **"Toca el QR"** invite the tap. On tap or Enter:

1. A phone rises from the bottom right over the counter: viewfinder frame, a scan line sweeps once ("Escaneando…").
2. The customer's card opens in the merchant's colour: **"Café del Barrio"**, "7 de 10 sellos", label **"Ejemplo"**.
3. A beat later the counter adds the Stamp: the eighth slot fills with `stamp-in`, the toast **"Sello sumado"** and the line **"Te faltan 2 sellos para tu café gratis"**.
4. **"Otra vez"** resets it. Reduced motion shows the final state instantly.

## 6. Static hero (phones, portrait tablets, coarse portrait, landscape phones, reduced motion)

Walnut ground. Kicker "Fomenta · Lista de espera", H1 "Cada visita, un sello.", "La tarjeta de sellos de tu negocio, en el celular de tus clientes. Sin tarjetitas de papel." Below it the ending frame as a 16:9 image (not cover-cropped, so the stand survives) with the same QR and "Toca el QR" interaction, then the CTA "Reservar mi lugar".

## 7. Below the hero (each section funnels to `#reservar`)

**S1 · Cómo funciona** (`#como-funciona`, canvas). Mono label "Cómo funciona". Title "Tres pasos en el mostrador." A horizontal track joined by a self-drawing jade line; three equal steps, each with its own product fragment:

1. "Tu cliente escanea tu QR." / "Su tarjeta se abre en el navegador del celular. Le pides su número una sola vez." (fragment: phone with the card)
2. "Tú tocas Sumar sello." / "Buscas su código en el mostrador y el sello le llega al instante." (fragment: the counter button and code 4821)
3. "Al décimo sello, su premio está listo." / "Lo canjeas con un toque y la tarjeta vuelve a empezar." (fragment: the full card with "¡Tu café gratis está listo!")

**S2 · Tu color, tu tarjeta** (canvas, a staggered three-photo gallery, a different skeleton from S1). Title "Cada comercio, su propia tarjeta." Lede "Tu nombre, tu color y tu premio. Tus clientes la reconocen apenas la abren." Three supporting stills in the hero's world (same warm, real, mid-morning light), each with a small card overlay in its own colour:

- Panadería, card mustard, "10 sellos = una bolsa de pan"
- Barbería, card black, "6 cortes = el séptimo gratis"
- Soda, card coffee brown, "10 sellos = un casado gratis"

**S3 · Sabes quién vuelve** (the one walnut section). Title "Sabes quién vuelve y quién no." Body "Tu lista de clientes te dice quién viene cada semana, quién está cerca del premio y quién dejó de venir. Sin hojas de cálculo." Fragment (label "Ejemplo"): three rows, "María Fernanda R. · hace 2 días · A 2 del premio", "José Pablo M. · hoy · Cada semana", "Daniela S. · hace 34 días · Dejó de venir".

**S4 · Preguntas** (`#preguntas`, canvas, an accordion), the real objections:

- "¿Mis clientes tienen que descargar una app?" / "No. Escanean tu QR y su tarjeta se abre en el navegador del celular. La pueden guardar en la pantalla de inicio si quieren."
- "¿Qué pasa si alguien pierde el celular?" / "La tarjeta no vive en el teléfono sino en su número. Entra desde otro celular con el mismo número y sus sellos siguen ahí."
- "¿Qué necesito en el mostrador?" / "Un celular o una tablet con internet para sumar sellos, y tu QR impreso cerca de la caja."
- "¿Pueden sumarse sellos falsos?" / "No. Solo tu equipo suma sellos, cada persona con su propio usuario, y cada sello queda registrado con la hora y quién lo hizo."
- "¿Puedo elegir el premio y cuántos sellos pide?" / "Sí. Defines el premio, cuántos sellos pide y el color de tu tarjeta. Puedes cambiarlo después; cada cambio rige desde ese día."
- "¿Cuánto cuesta?" / "Todavía no publicamos precios. Los comercios de la lista de espera los conocen primero, antes de abrir su cuenta."

**S5 · Reservar** (`#reservar`, the close). Title "Reserva tu lugar." Body "Empezamos en Costa Rica, con pocos comercios a la vez. Déjanos tu WhatsApp y te avisamos cuando haya lugar para el tuyo." The existing waitlist form (business name + WhatsApp, then the optional details), posting to `/api/waitlist`, so submissions land in the same list as `/` and `/landing2`. Success: the existing "Tu lugar está reservado…" state.

**Footer.** "Tarjeta de sellos para comercios", links "Versión billete" (`/`) and "Versión producto" (`/landing2`), "© {year} Fomenta · Hecho en Costa Rica", the ES/EN switch. No AI-imagery notice (the user's call: the images are provisional until real merchant photos exist).

## 8. Vector layer and environment

- **Signature:** the Stamp motif from the Fomenta mark (a filled circle and its drawn impression). It prints in at each section label (stroke sweep + fill), it is the slot shape on every card, and it is what the visitor earns on the counter.
- One self-drawing jade line through S1 joining the three steps, drawn by scroll, reversible.
- Background environment: one fixed layer behind the page, a slow warm window-light gradient drifting across the canvas (90s cycle) with fine grain, and a few whisper-level dust motes in the light. Paused off-screen and on hidden tabs.
- Reduced motion: lines drawn, Stamps printed, motes still, the interaction at its final state.

## 9. Engineering list

Blob fetch with the loading ring (streamed if the encode lands over 8 MB), poster painted first and set from JS inside the gated path, the dt-normalised lerp loop that rests, gated seeks with the error escape, delta-gated DOM writes, band pacing with the flick test, the four-layer legibility system with a worst-frame audit at 3.5:1, the five static-hero gates identical in CSS and JS and kept live with change listeners, complete without the video, reduced motion honoured live in both directions, `overflow-x: clip`, the quality floor. Built as a Next.js route beside `/landing2` (`app/landing3/`), copy from the `landing3` namespace of the message catalogue, the scrub engine as plain browser code inside one client component.

## 10. Copy gate

Every viewer-facing line above ships verbatim. Before anyone sees the page: zero em dashes, zero stock words (leverage, seamless, empower, unlock, robust, actionable, data-driven, solutions), and the body-copy sweep for AI tells. The staccato pairs ("Sin tarjetitas de papel.", "Cada visita, un sello.") are deliberate brand devices and stay.
