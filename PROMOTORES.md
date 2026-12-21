# Design package: /promotores ("Bajando a la calle")

Development-only, like `BRIEF.md` and `LANDING3.md`. The build consumes this file. Every quoted line of copy ships verbatim (es-CR is the source; `en` is translated from it in `messages/en.json`), except the lines marked **[open]**, which wait for the decision named beside them (section 11). Band ranges, timings and frame positions are starting points: measure them again once the footage exists.

**Status: the page is built, phone first** (`app/promotores/`, `components/promoters/`) with photographs from kie.ai (`scripts/generate-assets.mjs`) and tracked in FOM-209. Still missing: the desktop scroll hero, step two of the form and the link from the official landing. Sign-ups go to `POST /v1/promoter-waitlist` of the platform API; until that endpoint is deployed the form shows an error. The page is `noindex` until its copy is approved. The Promoters module (Linear project F, FOM-182 to FOM-208) is in backlog. This page sells a place on a waitlist, never a working product.

## 1. Brand premise

**La calle.** The official landing descends from a café's ceiling to its counter. This page walks out of that café's door. A driver's car already crosses the neighbourhood every day; with a Merchant's decal on it, people on the sidewalk can scan it, and the driver earns for the Customers they bring.

- **Audience:** car owners in Costa Rica: people who commute, drive for a platform or deliver. They arrive on a phone, often from a WhatsApp link.
- **One job:** reserve a place (name + WhatsApp).
- **What the visitor does:** picks a Merchant, watches the decal change on the car, scans it, and sees how a Scan becomes Earnings.
- **Proof:** none yet. Sample data is labelled "Ejemplo". No invented income, testimonials, counts or partner logos. The three Merchants are the fictional ones the official landing already uses.

**Vocabulary.** Say "promotor", "escaneo válido", "cliente nuevo", "ganancias", "sticker". Never "rendimientos", "inversión" or "ingreso pasivo" (they read as a financial product), nor "comisión" (in Fomenta a Commission belongs to a Staff Member) or "impresiones" (nobody can count who looked at a car).

## 2. Palette

The page keeps the `.l3` tokens and adds one dark ground. Walnut belongs to the café; asphalt belongs to the street.

```css
.l3.pr {
  --asphalt: #1f2426; /* replaces walnut: hero ground, panel section */
  --asphalt-2: #2b3134; /* raised surfaces on asphalt */
  --on-asphalt: #eef0ec; /* 13.7:1 on asphalt */
  --on-asphalt-2: #b9c0be; /* 8.5:1 on asphalt */
  --lane: #e3b23c; /* road paint: the route line and its dashes, never text or buttons */
  --scrim-rgb: 14, 18, 20;
}
```

Unchanged: `--canvas` #f3f0ea, `--accent` #0d6a4f (the CTA, white text at 6.6:1), `--accent-glow` #5fc39b (pulse, earned state on asphalt, 7.3:1), `--hero-ink` #f6f1e8.

**Merchant colours** drive the decal and the gallery, and nothing else:

| Merchant            | `--brand` | `--brand-ink` | Contrast |
| ------------------- | --------- | ------------- | -------- |
| Café del Barrio     | `#5b3a26` | `#f6efe6`     | 8.9:1    |
| Panadería La Espiga | `#c98f1d` | `#1c1406`     | 6.4:1    |
| Barbería Central    | `#171514` | `#f3ede2`     | 15.6:1   |

The QR itself is always near-black on white, whatever the brand, so it scans.

## 3. Type

The official trio, unchanged: **Bricolage Grotesque** (display), **Onest** (body), **IBM Plex Mono** (labels).

## 4. The decal

The page's central object. One component, `Decal`, drawn by the page (SVG and CSS) and reused in the hero, the static hero and the gallery.

- Portrait 3:4, like a 30 × 40 cm sticker, rounded corners, with a white die-cut border so even the black one stands out on a dark car.
- Top: the Merchant's name and simple mark on `--brand`.
- Centre: white panel with the QR and its full quiet zone (4 modules).
- Below: "Escanea y abre tu tarjeta".
- Foot: the small Fomenta mark and a reserved slot for an advertising label **[open: FOM-187]**.

**Placement in every image: the rear door, on the sidewalk side.** It is flat, it faces the people who can scan it safely on foot, and it does not cover glass. This is the safest assumption for the shoot, not a legal conclusion: confirm it with FOM-187 before paying for the final footage.

**The QR is real.** It encodes `https://fomentadigital.com/promotores` (version 3, 29 modules, error correction M): the short link keeps the modules large enough to scan on a 360 px phone. Generate it into `components/promoters/qr-path.ts`.

## 5. Hero footage

One 6-second shot between two stills, made with the pipeline of `public/landing3/hero-scrub.json`: nano-banana-pro for the frames, Kling 3.0 for the shot.

**Why the sticker is blank.** In the footage the decal is covered by its **white protective paper**, which is how a sticker looks while someone is applying it. At the end the page peels that paper away and reveals the Merchant's decal. The blank surface has a reason to exist, and the reveal becomes the signature moment.

**The car:** an ordinary, well-kept graphite-grey hatchback, about ten years old, no badges. Never a luxury car.

### 5.1 Last frame (generate first; reference: `hero-ending.webp` for the café's identity)

> Realistic photograph on a neighbourhood street in San José, Costa Rica, mid-morning, after light rain. Straight-on, eye-level view from the sidewalk of the side of an ordinary, well-kept graphite-grey compact hatchback parked at the curb, about ten years old, no badges. The frame shows the rear two thirds of the car; the rear passenger door faces the camera squarely, parallel to the image plane. On the flat painted panel of that rear door, below the window, slightly right of the centre of the frame, is one rectangular portrait sticker about 30 by 40 centimetres with softly rounded corners, completely covered by plain matte white protective paper, blank, nothing printed on it. At the right, beside the front door, the driver, a Costa Rican person in their thirties in plain everyday clothes, rests a hand on the roof and looks at the sticker with quiet satisfaction; they do not cover it. Across the street, softly out of focus, the front of the café from the reference image: black steel-framed windows, deep jade-green glazed tiles, warm light inside, a few people walking by. Tropical trees, damp asphalt with soft reflections. The upper left of the frame is calm and uncluttered. Real textures and natural imperfections, documentary-style realism, not a 3D render, not a car advertisement. Rich, true colours, soft morning daylight. Full-frame cinema camera, 35mm lens, shallow depth of field, 16:9. No text, no letters, no numbers, no logos, no signage, no car brand emblem, number plate out of frame, no QR code, no watermark anywhere.

Target: decal centred near 56% x, 58% y, about 12% of the frame's width, no perspective tilt. Reject the frame if the decal is skewed, because the page overlay is a flat rectangle.

### 5.2 First frame (reference: the approved last frame)

> Use the reference image for the car, the sticker, the driver's clothes, the street and the light. Very first moment of a slow camera move that will pull straight back to the reference view. Close-up, straight-on, of the same graphite-grey rear door: the driver's two hands smooth down the same portrait sticker, covered by plain matte white protective paper, pressing from the centre outwards. The sticker and hands fill the right half of the frame; the left half is the calm, dark painted metal of the door with soft reflections of trees and sky. Fine real detail: skin, a tiny air bubble under the paper, a few raindrops on the paint. Documentary-style realism, not a 3D render. 50mm lens, shallow depth of field, 16:9. No text, no letters, no numbers, no logos, no QR code, no emblem, no watermark anywhere.

### 5.3 The shot

> One continuous shot, no cuts. It opens close on two hands smoothing a white-papered sticker onto the rear door of a graphite-grey car. The hands finish and leave the sticker as the camera pulls slowly and steadily straight back at constant height, always facing the door squarely. The driver steps back with it and comes to rest beside the front door at the right, looking at the sticker. The street reveals itself: the parked car, damp asphalt, trees, the jade-tiled café across the street, a few people walking by on the sidewalk. Leaves sway slightly, reflections shimmer on the paint. The car never moves and the sticker stays fixed to the door, flat, white and blank. The shot ends at rest, straight-on, and holds still for the last moment. Realistic, cinematic, natural motion. No text or lettering anywhere.

Encode like the official one: libx264 crf 22, a keyframe every 8 frames, faststart, no audio, under 6 MB. Save the prompts, task ids and processing to `public/promotores/hero-scrub.json`.

### 5.4 Phone still (a separate image, not a crop)

**As built:** the 4:5 photographs show a **bare door**, because image models would not hold a portrait sticker at the right size; the page draws the paper and the decal. `car-bakery` came first and is the framing reference for the others. The approved wide shot, `hero-ending.webp`, is also bare: for the footage of 5.2 and 5.3, put the blank paper on that frame first. The prompt below is the original plan.

Same scene and prompt as 5.1, recomposed at **4:5**: the rear door fills most of the frame, the decal is centred and about 38% of the width, the driver is partly visible at the right. On a 390 px phone the decal is then about 150 px wide. A crop of the wide frame would leave it near 47 px, too small to read or scan.

## 6. Hero band map (460vh, scroll range 360vh, as on the official page)

| Band | Range        | Footage moment                                             | Copy (verbatim)                                                                                                                                                        | Entrance                                                      |
| ---- | ------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1    | 0.00 to 0.22 | Hands smoothing the sticker                                | kicker "Fomenta Promotores · Lista de espera" / H1 "Tu carro ya anda en la calle. Que te genere." / "Pega el QR de un comercio y gana por los clientes que le llevas." | words pressed flat from the centre, one-time load ramp        |
| 2    | 0.28 to 0.50 | The hands leave, the camera pulls back, the driver appears | "Tú eliges la marca." / "Comercios de tu zona, cada uno con su propio QR."                                                                                             | blur-to-sharp                                                 |
| 3    | 0.56 to 0.76 | The street opens, people walk by                           | "La gente lo escanea." / "Cuando estás parqueado, en una fila o esperando un pedido."                                                                                  | approach-from-depth, reversed (settling back with the camera) |
| 4    | 0.82 to 1.00 | At rest; the paper peels and the decal appears             | kicker "Pruébalo" / "Escanea el carro." / "Así empieza una ganancia." / CTA "Quiero ser promotor" · "Cómo funciona"                                                    | word-by-word rise after the peel                              |

Text lane: the left half in every band. The footage rests at progress 0.80; the decal can be used from 0.84.

H1 size: this headline is longer than the official one. Cap it at three lines on desktop and reduce `--step-hero` on this page if needed.

## 7. The interactive moment

### 7.1 The peel (signature)

At 0.80 the white paper lifts from its top right corner and comes off diagonally in 700 ms (`--ease-in-out`), revealing the Café del Barrio decal. Built with `clip-path` on the paper layer plus one small transformed corner fold; no blur, no layout properties. Scrolling back above 0.80 puts the paper back.

### 7.2 Choosing a Merchant

Three chips under the band 4 copy, each with its colour dot: "Café del Barrio", "Panadería La Espiga", "Barbería Central". Choosing one peels the current decal to show the next (320 ms) and resets the scan. They are a radio group labelled "Elige la marca del sticker", usable with the arrow keys.

### 7.3 The scan

A soft jade ring and the label **"Toca el QR"** invite the tap. A phone rises from the bottom right; it may cover the driver, never the decal. Every state carries the label **"Ejemplo"**.

| Step       | At      | Phone header               | Content                                                                          |
| ---------- | ------- | -------------------------- | -------------------------------------------------------------------------------- |
| `scanning` | 0 ms    | "Celular de quien escanea" | Viewfinder, one sweep, "Escaneando…"                                             |
| `opened`   | 1150 ms | "Celular de quien escanea" | The Merchant's card opens in its colour, "Abre tu tarjeta"                       |
| `valid`    | 2400 ms | "Tu celular"               | The phone turns over to the Promoter's side. First line lights: "Escaneo válido" |
| `client`   | 3900 ms | "Tu celular"               | "Días después" / second line: "Cliente nuevo: hizo su primera compra"            |
| `earned`   | 5000 ms | "Tu celular"               | Both lines join one total: "Sumado a tus ganancias" and the button "Otra vez"    |

No amounts appear. "Días después" stays: a Conversion needs a validated purchase, and the demo must not suggest it is instant.

Reduced motion: the decal is already revealed and a tap shows the `earned` state at once. The result is announced once through a polite live region, not once per step.

## 8. Static hero (design this one first)

Served through the same five gates as the official hero: phones, portrait tablets, coarse portrait, short landscape and reduced motion. Most drivers will probably see this version.

Order on a 390 px phone: kicker, H1, "Pega el QR de un comercio y gana por los clientes que le llevas.", CTA "Quiero ser promotor", the 4:5 still with the live decal, the three chips, the phone demo. The CTA and the top of the car must be visible without scrolling at 390 × 844. The peel plays once, when half the image is in view.

## 9. Below the hero (every section leads to `#reservar`)

**Nav:** "Cómo funciona", "Cómo ganas", "Tu panel", "Preguntas", the ES/EN switch, CTA "Quiero ser promotor". The mark links to `/`.

**S1 · Cómo funciona** (`#como-funciona`, canvas). Label "Cómo funciona". Title "Tres pasos y a la calle." The steps are joined by a road: an asphalt line whose `--lane` dashes advance with the scroll.

1. "Registras tu carro." / "Con tu número de celular y los datos del carro. Lo revisamos antes de aprobarlo." (fragment: a form with the car's silhouette and "En revisión")
2. "Eliges un comercio." / "Ves cuánto paga cada uno antes de sumarte." (fragment: two Merchant rows, one with "Sumarme")
3. "Pegas su QR." / "Es único: cada escaneo queda a tu nombre." (fragment: the decal)

**S2 · Cómo ganas** (`#como-ganas`, canvas). Title "Dos formas de ganar." Two large statements side by side, joined by a plus sign, not a row of cards:

- "Por cada escaneo válido." / "Alguien escanea tu QR con su celular."
- "Por cada cliente nuevo." / "Esa persona se registra y hace su primera compra en el comercio."

Closing line: "Cada comercio define cuánto paga y con qué presupuesto. Lo ves antes de pegar nada." **[open: FOM-183, FOM-184]**

**S3 · Elige tu marca** (canvas, the staggered gallery of the official page). Title "Tu carro, con la marca que tú elijas." Lede "Panaderías, barberías, sodas. Te sumas a las que te gustan." Three 4:5 photographs, each with a different everyday car and a blank sticker that takes the live `Decal`:

- Bakery: a cream hatchback outside a bakery with mustard tiles.
- Barber: a dark blue sedan on a city street in the late afternoon.
- Soda: a small red pickup beside a neighbourhood soda.

Prompts follow 5.1 (same realism and exclusions), changing the car, the place and the light. The sticker must face the camera squarely in all three.

**S4 · Tu panel** (`#tu-panel`, the one asphalt section). Title "Sabes qué hizo cada escaneo." Body "Escaneos, clientes nuevos y ganancias de cada comercio, en tu celular." Fragment labelled "Ejemplo":

| Comercio            | Escaneos válidos | Clientes nuevos | Ganancias       |
| ------------------- | ---------------- | --------------- | --------------- |
| Café del Barrio     | 34               | 4               | "Por confirmar" |
| Panadería La Espiga | 21               | 2               | "Confirmadas"   |
| Barbería Central    | 12               | 1               | "Pagadas"       |

Earnings show their state, not an amount.

**S5 · Juego limpio** (canvas, two columns of plain text). Title "Juego limpio para todos."

- "Qué cuenta": "Una persona que escanea tu QR con su propio celular." / "Un cliente nuevo que hace su primera compra."
- "Qué no cuenta": "Tus propios escaneos." / "El mismo celular escaneando una y otra vez." **[open: FOM-184, FOM-189]**
- Privacy line: "Quien escanea es anónimo hasta que decide registrarse. No seguimos su ubicación."

**S6 · Preguntas** (`#preguntas`, the accordion). Title "Lo que preguntan los conductores."

- "¿Cuánto voy a ganar?" / "Todavía no publicamos montos. Dependerá de lo que pague cada comercio y de cuánta gente escanee tu QR. No te vamos a prometer una cifra."
- "¿Quién me paga?" / "Lo estamos definiendo. Vas a conocer quién paga, cuándo y cómo antes de pegar cualquier sticker." **[open: FOM-183]**
- "¿El sticker daña la pintura?" / "Todavía estamos eligiendo el material. Te diremos cuál es y cómo se quita antes de que lo pegues." **[open: supplier]**
- "¿Puedo llevar varias marcas?" / "Sí, puedes sumarte a varios comercios. Cada uno tiene su propio QR." **[open: FOM-190, FOM-187 for limits]**
- "¿Sirve si manejo taxi, plataforma o reparto?" / "Estamos revisando las reglas para cada caso. Anótate y cuéntanos cómo usas tu carro." **[open: FOM-187]**
- "¿Y si tengo moto?" / "Empezamos solo con carros. Anótate igual y te avisamos si abrimos para motos."
- "¿Puedo salirme?" / "Sí. Dejas el programa del comercio y quitas el sticker."

**S7 · Reservar** (`#reservar`, the close, over the hero's last frame). Title "Reserva tu lugar." Body "Empezamos en Costa Rica, con pocos carros a la vez. Déjanos tu WhatsApp y te avisamos cuando puedas sumarte." Form in section 10.

**S8 · Franja para comercios** (a single band with a text link, quieter than the close). "¿Tienes un negocio?" / "Pon tu marca en la calle." / link "Ver Fomenta para comercios" to `/`.

**Footer.** "Promotores de Fomenta", link "Para comercios" (`/`), "© {year} Fomenta · Hecho en Costa Rica", the ES/EN switch.

**On the official landing:** add one footer link, "Para conductores", to `/promotores`. Its nav keeps selling to Merchants only.

**Meta.** Title "Fomenta Promotores · Que tu carro te genere". Description "Pega en tu carro el QR de un comercio y gana por los clientes que le llevas. Lista de espera en Costa Rica." A 1200 × 630 share image of the last frame with the café decal: WhatsApp is the likely way in, so the preview matters.

## 10. The form

**Step one (reserves the place):** "Tu nombre" (placeholder "María Rojas", `autocomplete="name"`), "Tu WhatsApp" (+506, 8 digits), button "Quiero ser promotor". Fine print: "Te escribimos solo sobre el programa de promotores. Sin spam."

**Step two (optional, after success):** title "Tu lugar está reservado." / "Te escribimos al {phone} cuando puedas sumarte." / "Si nos cuentas un poco más, sabremos dónde empezar:"

- "Provincia": the seven existing options.
- "¿Qué manejas?": "Carro", "Pickup", "Moto".
- "¿Cómo lo usas?": "Uso personal", "Plataforma", "Reparto", "Taxi".
- Buttons "Enviar" and "Ahora no". Then: "Gracias. Con eso ya sabemos cómo avisarte."

**Errors:** "Escribe tu nombre." / "Revisa el número: son 8 dígitos, como 8888 8888." / "No pudimos guardar tu lugar. Revisa tu conexión e inténtalo de nuevo."

Never ask here for a national ID, licence, plate, bank account or SINPE number.

**Storage.** The current list cannot hold this form as it is: `merchants.waitlist_requests` requires `business_name`, its `kind` only accepts business types, and it has no columns for vehicle or use.

- **Recommended:** a separate Promoter waitlist in the platform (table, endpoint, and its own tab under Solicitudes). Drivers are people, not businesses, and the two lists are followed up differently. The landing gets its own `/api/promotores` route.
- **Stopgap, step one only:** post to the existing list with `source: 'landing-promotores'` and the driver's name as `businessName`. The API already accepts that source. The cost is drivers mixed with businesses in Solicitudes, so use it only to open early, and hide step two.

## 11. Open decisions

| Decision                                   | Issue   | What it holds back                                                           |
| ------------------------------------------ | ------- | ---------------------------------------------------------------------------- |
| Who pays Promoters, and when               | FOM-183 | Any amount, "¿Quién me paga?", S2's closing line                             |
| What a Valid Scan is                       | FOM-184 | S2, S5                                                                       |
| How a Conversion is attributed             | FOM-185 | The "cliente nuevo" wording in the hero demo, S2 and S5                      |
| Vehicle advertising, tax and personal data | FOM-187 | Decal placement and label, taxi and platform answer, the form's privacy text |
| Fraud rules                                | FOM-189 | S5                                                                           |
| MVP scope and pilot                        | FOM-190 | Several Merchants per car, launch zone                                       |
| Sticker material and supplier              | none    | The paint answer                                                             |

The waitlist can open before these close if the **[open]** lines are reviewed first. FOM-187 is the one to ask about before launch: the page collects personal data and invites people to advertise on their cars.

## 12. Engineering list

- Route `app/promotores/page.tsx`, styles in `app/promotores/promotores.css` under `.l3.pr`, loaded after `landing3.css`; components in `components/promoters/`; copy in a `promoters` namespace in both message files.
- `components/l3/hero.tsx` hardcodes its video, poster, ending, byte size and copy. Extract the scrub engine into a shared hook, `useScrubHero({ video, bytes, poster, ending, restAt, settledAt })`, and have both pages use it. Do not copy the 300 lines. The official hero must behave exactly as before.
- The five gate queries must match between CSS and JS character for character.
- `Decal` is positioned in percentages of the frame, like `.l3-cardface`. Measure them on the final still, once for 16:9 and once for 4:5.
- `useDecalScan` follows `useScan`: timers cleared on reset, on changing the Merchant and on unmount.
- Budgets on a mid-range Android over 4G: LCP under 2.5 s on the static hero, the phone still under 120 KB, and no video request when a gate matches.
- Each image ships with its provenance JSON. All people are generated: never present them as real Promoters, and never attach names or quotes to them.

## 13. Build order

1. Approve this package and the last frame (5.1). Everything depends on that image.
2. Build the static hero at 390 px with `Decal`, the chips and the scan.
3. Build S1 to S8 and the form.
4. Generate the first frame and the shot; extract `useScrubHero`; add the desktop hero.
5. Set up storage, review the **[open]** lines, translate to English, launch.

## 14. Done when

- [ ] The decal's QR scans with a real iPhone and a real Android from a laptop screen, for all three Merchants, and opens `/promotores`.
- [ ] The decal stays on the door at 1280, 1440, 1920 and ultrawide widths, and at 360, 390 and 430 on the static hero.
- [ ] Chips, QR, "Otra vez", accordion and form work with the keyboard alone, with visible focus and targets of at least 44 px.
- [ ] Reduced motion, a failed video and JavaScript disabled each leave a complete, readable page.
- [ ] Hero text holds at least 4.5:1 over its worst frame (3:1 for the large headlines).
- [ ] A test sign-up reaches Solicitudes and can be told apart from a business.
- [ ] The official landing looks and behaves as before, apart from its new footer link.
- [ ] Copy gate: zero em dashes, zero amounts, none of the words section 1 rules out, and no **[open]** line shipped without review.
