#!/usr/bin/env node
/**
 * Builds the landing's engraved vignettes with kie.ai and turns each one into a single-ink mask.
 *
 *   KIE_API_KEY=... node scripts/generate-assets.mjs              # every missing asset
 *   node scripts/generate-assets.mjs --only hero-merchant --force # regenerate one
 *   node scripts/generate-assets.mjs --model gpt-image-2-text-to-image
 *   node scripts/generate-assets.mjs --reprocess                  # redo the masks from the cached originals
 *   node scripts/generate-assets.mjs --only l2-restaurant,l2-cafe       # the /landing2 photographs
 *
 * Pipeline per asset:
 *   1. POST /api/v1/jobs/createTask with the prompt (style + subject), poll /api/v1/jobs/recordInfo.
 *   2. Download the original into scripts/.cache/<id>.png (kie deletes results after 14 days).
 *   3. Convert it to an ink mask: luminance becomes alpha, colour becomes black, so the page can
 *      print the engraving in any ink with `mask-image` (jade, vermilion, a Merchant's colour).
 *      The edges fade out radially, the way a vignette sits on a banknote.
 *   4. Write public/assets/<id>.webp and public/assets/<id>.json (provenance: model, prompt, task).
 *
 * Assets with `kind: 'photo'` (the /landing2 set) skip the mask: they are resized to 1600px wide
 * and saved as WebP with their colour kept.
 *
 * Assets with `dir` (the /promotores set) go to public/<dir>/ and bring their own `style`. `ref` names
 * another asset whose picture is sent along, so both show the same car and person. The doors are
 * bare in the photographs: the page draws the live decal over them.
 *
 * The key is read from the environment only and never written anywhere.
 */
import { mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'scripts', '.cache');
const OUT = path.join(ROOT, 'public', 'assets');
const API = 'https://api.kie.ai/api/v1';

/** One house style for every plate, so the set reads as one printing. */
const STYLE = [
  'Banknote intaglio line engraving vignette, the kind printed on currency and old stock certificates.',
  'Single ink: pure black linework on a pure white background. Fine parallel hatching, cross-hatching',
  'and stipple build every tone; no grey wash, no colour, no gradients, no photographic shading.',
  'Crisp, even line weight like a steel engraving, high detail, elegant and calm.',
  'The subject is isolated and its edges dissolve into white paper in an oval vignette.',
  'No text, no letters, no numbers, no logos, no frame, no border, no signature.',
].join(' ');

/** The /landing2 photographs: modern city venues, polished and contemporary, never rustic. */
const PHOTO_STYLE = [
  'Editorial lifestyle photograph of a modern, design-led business in a city (San José, Costa Rica),',
  'contemporary interior, clean materials (light wood, concrete, white tile, black steel), natural daylight',
  'with warm practical lighting, true colours, shot on a 35mm lens, shallow depth of field.',
  'Polished and current, not rustic, not artisanal, not a small-town shop.',
  'No text, no letters, no signs with words, no logos, no brand names, no screens showing content, no watermark.',
].join(' ');

/** The /promotores photographs: one ordinary car at the curb, a clean door for the live decal. */
const STREET_STYLE = [
  'Realistic documentary-style photograph on a neighbourhood street in San José, Costa Rica.',
  'The camera stands on the sidewalk at door height, aimed at a right angle to the side of a parked car:',
  'a flat side view, the car body parallel to the image plane, horizontal lines perfectly horizontal.',
  'Real textures and natural imperfections, not a 3D render, not a car advertisement, rich true colours,',
  'full-frame cinema camera, 50mm lens, shallow depth of field.',
  'The car is ordinary, clean and well kept, about ten years old, with correct real-world proportions.',
  'The door is bare paint: no sticker, no paper, no badge, no emblem, no scratches. No number plate in view.',
  'No text, no letters, no numbers, no logos, no signs, no QR code, no watermark anywhere.',
].join(' ');

/** The tight frame the 4:5 photographs share, so the decal lands on the same spot on each. */
const DOOR_FRAME =
  'Very tight vertical framing on the rear passenger door, which is wider than half the frame. The top ' +
  'quarter of the frame shows the roof line and what is across the street; the rear side window sits in ' +
  'the next fifth; the smooth, empty painted door panel below the window fills the whole lower half of ' +
  'the frame, down to the sill and a thin strip of curb at the bottom edge. The door handle is high, just ' +
  'under the window. Only a small part of the rear wheel is visible at the lower left edge. ';

/** For the photographs that take their frame from another one (`ref`). */
const SAME_FRAME =
  'Use the reference image only for the camera: keep exactly its position, its flat side view and where ' +
  'the closed rear door, window line and sill fall in the frame. Everything else is a different place and ' +
  'a different car. ';

/** The plates the pages use. `ratio` follows the slot each one fills. */
const ASSETS = [
  {
    id: 'hero-merchant',
    ratio: '4:5',
    subject:
      'Portrait of a cheerful Costa Rican woman in her fifties who runs a small neighbourhood soda, ' +
      'wearing an apron, standing behind a wooden counter and pressing a small rubber stamp onto a ' +
      'paper loyalty card held in her other hand. Behind her: shelves with glass jars, a traditional ' +
      'chorreador cloth coffee filter on its wooden stand, a hanging fern. Three-quarter view, bust and hands.',
  },
  {
    id: 'counter-scene',
    ratio: '3:2',
    subject:
      'The wooden counter of a small Costa Rican bakery: on the counter a little standing sign printed ' +
      'with a square QR code, a smartphone resting beside it, a tablet on a stand, a service bell. ' +
      'Behind the counter a glass display case full of bread rolls and pastries, baskets of bread on shelves.',
  },
  {
    id: 'vignette-cafe',
    ratio: '1:1',
    subject:
      'A small corner cafetería in a Costa Rican town: low building with a corrugated tin roof and ' +
      'wooden eaves, open wooden door, a bicycle leaning on the wall, potted plants and a bench outside.',
  },
  {
    id: 'vignette-barberia',
    ratio: '1:1',
    subject:
      'Inside a neighbourhood barbershop: a classic reclining barber chair, a large mirror, a barber ' +
      'trimming a seated customer’s hair with scissors and comb, a shelf of bottles.',
  },
  {
    id: 'vignette-panaderia',
    ratio: '1:1',
    subject:
      'A baker in a small neighbourhood bakery pulling a long tray of round bread loaves out of a ' +
      'brick oven with a wooden peel, flour sacks beside him.',
  },
  {
    id: 'colibri',
    ratio: '1:1',
    subject:
      'A hummingbird hovering beside a heliconia flower, wings spread, tropical leaves behind, ' +
      'in the tradition of fauna vignettes on Latin American banknotes.',
  },
  {
    id: 'l2-restaurant',
    kind: 'photo',
    ratio: '16:9',
    subject:
      'The counter of a modern casual restaurant at lunchtime: a polished concrete counter with a ' +
      'plated bowl of food and a glass of iced tea, a small acrylic stand holding a square black and ' +
      'white QR code, pendant lights above, cooks in black aprons working at the open kitchen pass ' +
      'behind, softly out of focus.',
  },
  {
    id: 'l2-cafe',
    kind: 'photo',
    ratio: '4:5',
    subject:
      'A barista in a modern specialty coffee shop pouring steamed milk into a latte beside a ' +
      'stainless espresso machine; minimal interior with light wood and white tiles, large windows ' +
      'onto a city street, morning light.',
  },
  {
    id: 'l2-panaderia',
    kind: 'photo',
    ratio: '4:5',
    subject:
      'The display counter of a modern bakery-café: croissants, pastries and sourdough loaves neatly ' +
      'arranged on clean shelves and in a glass case, minimalist interior, a staff member in a linen ' +
      'apron placing a fresh tray.',
  },
  {
    id: 'l2-barberia',
    kind: 'photo',
    ratio: '4:5',
    subject:
      'A contemporary barbershop in the city: modern black barber chairs, large round mirrors, dark ' +
      'wood and matte black interior, a barber trimming a seated customer with clippers.',
  },
  {
    id: 'l2-scan',
    kind: 'photo',
    ratio: '4:5',
    subject:
      'Over-the-shoulder view of a young professional holding a smartphone up to a small square QR ' +
      'code stand on the counter of a modern café; the phone screen is turned away from the camera; ' +
      'city street visible through the window, shallow depth of field.',
  },
  {
    id: 'car-bakery',
    kind: 'photo',
    dir: 'promotores',
    style: STREET_STYLE,
    ratio: '4:5',
    width: 1080,
    crop: { left: 0.0, top: 0.079, width: 0.756 },
    subject:
      DOOR_FRAME +
      'A cream-coloured compact hatchback, soft early morning light, nobody near it. Across the ' +
      'street, softly out of focus: a neighbourhood bakery with warm mustard-yellow glazed tiles and ' +
      'loaves of bread in a lit window.',
  },
  {
    id: 'hero-still',
    kind: 'photo',
    dir: 'promotores',
    style: STREET_STYLE,
    ref: 'car-bakery',
    ratio: '4:5',
    width: 1080,
    crop: { left: 0.165, top: 0.032, width: 0.835 },
    subject:
      SAME_FRAME +
      'The car is a graphite-grey compact hatchback with fine raindrops on it, mid-morning after light rain, the asphalt damp. At the right edge of the frame, in front of the front door, between the camera and the car, stands the driver, a Costa Rican woman in her thirties with dark curly hair, in a plain cream sweater and dark blue trousers, seen from the side and partly cropped by the frame edge, one hand resting on the roof, looking left and down at the rear door with quiet satisfaction. She covers only the front door, never the rear door. Across the street, softly out of focus: a modern café front with deep jade-green glazed tiles, black steel-framed windows and warm light inside.',
  },
  {
    id: 'car-barber',
    kind: 'photo',
    dir: 'promotores',
    style: STREET_STYLE,
    ref: 'car-bakery',
    ratio: '4:5',
    width: 1080,
    crop: { left: 0.0, top: 0.117, width: 0.661 },
    subject:
      SAME_FRAME +
      'The car is a dark blue four-door sedan, all doors closed, in the warm light of the late afternoon, nobody near it. Across the street, softly out of focus: a modern barbershop with a plain matte black front without any sign, amber light inside and one red, white and blue barber pole on its wall.',
  },
  {
    id: 'car-soda',
    kind: 'photo',
    dir: 'promotores',
    style: STREET_STYLE,
    ratio: '4:5',
    width: 1080,
    crop: { left: 0.186, top: 0.095, width: 0.677 },
    subject:
      DOOR_FRAME +
      'A red double-cab pickup truck at midday, nobody near it. Across the street, softly out of ' +
      'focus: a small Costa Rican soda (neighbourhood diner) with cream walls, coffee-brown wood, a ' +
      'red and white striped awning and hanging ferns.',
  },
  {
    id: 'hero-ending',
    kind: 'photo',
    dir: 'promotores',
    style: STREET_STYLE,
    ratio: '16:9',
    width: 1920,
    ref: 'hero-still',
    subject:
      'Use the reference image for the same car, the same driver and clothes, the same café, street ' +
      'and light, seen from further back in a wide frame. The whole side of the car is in view in the ' +
      'right two thirds of the frame, its rear door near the centre of the frame, bare. The driver ' +
      'stands beside the front door, one hand on the roof, looking at the rear door and not covering ' +
      'it. Across the street, out of focus, the jade-tiled café; tropical trees, damp asphalt with ' +
      'soft reflections. The left third of the frame is calm and uncluttered.',
  },
];

const MODELS = {
  'nano-banana-pro': (prompt, ratio, images = []) => ({
    prompt,
    image_input: images,
    aspect_ratio: ratio,
    resolution: '2K',
    output_format: 'png',
  }),
  'nano-banana-2-1': (prompt, ratio) => ({
    prompt,
    image_input: [],
    aspect_ratio: ratio,
    resolution: '2K',
    output_format: 'png',
  }),
  'gpt-image-2-text-to-image': (prompt, ratio) => ({
    prompt,
    aspect_ratio: ratio,
    resolution: '2K',
  }),
  'seedream/5-5-text-to-image': (prompt, ratio) => ({
    prompt,
    aspect_ratio: ratio,
    size: '2K',
    output_format: 'png',
    background: 'opaque',
  }),
};

// ---------------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const model = option('model') ?? 'nano-banana-pro';
const only = option('only')?.split(',');
const force = flag('force');
const reprocess = flag('reprocess');

if (!MODELS[model]) fail(`Unknown model "${model}". Known: ${Object.keys(MODELS).join(', ')}`);

const key = process.env.KIE_API_KEY;
if (!key && !reprocess) fail('Set KIE_API_KEY in the environment.');

await mkdir(CACHE, { recursive: true });
await mkdir(OUT, { recursive: true });

const queue = ASSETS.filter((asset) => !only || only.includes(asset.id));
// An asset with a `ref` waits for the picture it refers to.
const running = new Map();
for (const asset of queue) {
  running.set(
    asset.id,
    Promise.resolve(running.get(asset.ref)).then(() => build(asset)),
  );
}
const results = await Promise.allSettled(running.values());

let failed = 0;
results.forEach((result, index) => {
  const id = queue[index].id;
  if (result.status === 'fulfilled') console.log(`✓ ${id} → ${result.value}`);
  else {
    failed += 1;
    console.error(`✗ ${id}: ${result.reason?.message ?? result.reason}`);
  }
});
process.exit(failed ? 1 : 0);

// ---------------------------------------------------------------------------------------------

async function build(asset) {
  const original = path.join(CACHE, `${asset.id}.png`);
  const out = asset.dir ? path.join(ROOT, 'public', asset.dir) : OUT;
  const target = path.join(out, `${asset.id}.webp`);
  const photo = asset.kind === 'photo';
  const prompt = `${asset.style ?? (photo ? PHOTO_STYLE : STYLE)}\n\nSubject: ${asset.subject}`;
  const width = asset.width ?? 1600;
  await mkdir(out, { recursive: true });

  if (!force && !reprocess && (await exists(target))) return `${rel(target)} (kept)`;

  let provenance;
  if (reprocess || (!force && (await exists(original)))) {
    provenance = JSON.parse(
      await readFile(path.join(out, `${asset.id}.json`), 'utf8').catch(() => '{}'),
    );
    if (!(await exists(original))) throw new Error('no cached original; run without --reprocess');
  } else {
    // A task already paid for (an interrupted run) is resumed, not created again.
    const pending = path.join(CACHE, `${asset.id}.task`);
    let taskId =
      !force && (await exists(pending)) ? (await readFile(pending, 'utf8')).trim() : null;
    if (taskId) log(asset.id, `resuming task ${taskId}`);
    else {
      const images = asset.ref ? [await resultUrl(asset.ref, out)] : undefined;
      taskId = await createTask(MODELS[model](prompt, asset.ratio, images));
      await writeFile(pending, taskId);
      log(asset.id, `task ${taskId}`);
    }
    const record = await waitFor(asset.id, taskId).catch(async (error) => {
      await rm(pending, { force: true }); // a failed task is never resumed
      throw error;
    });
    const url = JSON.parse(record.resultJson).resultUrls?.[0];
    if (!url) throw new Error('task succeeded without a result URL');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`download failed: HTTP ${response.status}`);
    await writeFile(original, Buffer.from(await response.arrayBuffer()));
    provenance = {
      id: asset.id,
      source: 'kie.ai',
      model,
      taskId,
      ratio: asset.ratio,
      ...(asset.ref ? { reference: asset.ref } : {}),
      prompt,
      generatedAt: new Date().toISOString(),
      creditsConsumed: record.creditsConsumed ?? null,
    };
  }

  if (photo) await toPhoto(original, target, width, asset.crop);
  else await toInkMask(original, target);
  await writeFile(
    path.join(out, `${asset.id}.json`),
    JSON.stringify(
      {
        ...provenance,
        processing: photo
          ? `${asset.crop ? 'cropped, ' : ''}resized to ${width}px wide, WebP, colour kept`
          : 'luminance → alpha ink mask, radial edge fade, WebP',
      },
      null,
      2,
    ),
  );
  return rel(target);
}

/** The hosted picture of an asset made earlier; kie keeps results for 14 days. */
async function resultUrl(id, dir) {
  const { taskId } = JSON.parse(await readFile(path.join(dir, `${id}.json`), 'utf8'));
  const { data } = await kie(`/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);
  return JSON.parse(data.resultJson).resultUrls[0];
}

async function createTask(input) {
  const body = await kie('/jobs/createTask', {
    method: 'POST',
    body: JSON.stringify({ model, input }),
  });
  return body.data.taskId;
}

async function waitFor(id, taskId) {
  const started = Date.now();
  let delay = 3000;
  for (;;) {
    await sleep(delay);
    const { data } = await kie(`/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);
    if (data.state === 'success') return data;
    if (data.state === 'fail')
      throw new Error(`generation failed (${data.failCode}): ${data.failMsg}`);
    if (Date.now() - started > 8 * 60_000) throw new Error('timed out after 8 minutes');
    log(id, data.state);
    delay = Math.min(delay * 1.4, 10_000);
  }
}

/** kie answers HTTP 200 with its own `code`; anything but 200 is an error. */
async function kie(endpoint, init = {}) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(`${API}${endpoint}`, {
      ...init,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    });
    const body = await response
      .json()
      .catch(() => ({ code: response.status, msg: response.statusText }));
    if (body.code === 200) return body;
    if (body.code === 429 && attempt < 5) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    const hints = {
      401: 'check KIE_API_KEY',
      402: 'not enough credits',
      455: 'kie is in maintenance',
    };
    throw new Error(
      `kie ${endpoint.split('?')[0]} → ${body.code} ${body.msg ?? ''} ${hints[body.code] ?? ''}`.trim(),
    );
  }
}

/**
 * Ink = darkness. A gentle curve keeps the hairlines (they would vanish under a hard threshold)
 * and drops the paper to fully transparent; a radial falloff dissolves the rectangle's edges.
 */
async function toInkMask(input, output) {
  const image = sharp(input).resize({ width: 1280, withoutEnlargement: true }).greyscale();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const rgba = Buffer.alloc(width * height * 4);
  const cx = width / 2;
  const cy = height / 2;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      const darkness = 1 - data[i * info.channels] / 255;
      let ink = Math.min(1, Math.max(0, (darkness - 0.08) / 0.72)) ** 0.85;

      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const fade = 1 - smoothstep(0.78, 1.08, distance);
      ink *= fade;

      rgba[i * 4 + 3] = Math.round(ink * 255); // RGB stays 0: black ink
    }
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 70, alphaQuality: 80, effort: 6 })
    .toFile(output);
}

/** A photograph keeps its colour; it is only sized for the page and compressed. */
async function toPhoto(input, output, width, crop) {
  const image = sharp(input);
  if (crop) {
    // Fractions of the original; the crop keeps its shape.
    const size = await image.metadata();
    image.extract({
      left: Math.round(size.width * crop.left),
      top: Math.round(size.height * crop.top),
      width: Math.round(size.width * crop.width),
      height: Math.round(size.height * crop.width),
    });
  }
  await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(output);
}

function smoothstep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function rel(file) {
  return path.relative(ROOT, file).replaceAll('\\', '/');
}
function log(id, message) {
  console.log(`  ${id}: ${message}`);
}
async function exists(file) {
  return access(file).then(
    () => true,
    () => false,
  );
}
function fail(message) {
  console.error(message);
  process.exit(1);
}
