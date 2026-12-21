import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

/**
 * Waitlist sign-ups. Each one is validated here and forwarded to the Fomenta platform API, which
 * stores it as a Waitlist Request that Operators follow up in the Command Center (Solicitudes).
 *
 * FOMENTA_API_URL is the platform's public base URL (the API answers under /v1) and
 * WAITLIST_INGEST_TOKEN the token the API expects. Both are server-only: the browser never sees
 * them. Without them (local development) a sign-up is only logged.
 */

const PHONE = /^[245678]\d{7}$/;
const KINDS = new Set(['soda', 'cafe', 'bakery', 'beauty', 'shop', 'other', '']);
const LOCATIONS = new Set(['one', 'few', 'many', '']);
const PROVINCES = new Set([
  'San José',
  'Alajuela',
  'Cartago',
  'Heredia',
  'Guanacaste',
  'Puntarenas',
  'Limón',
  '',
]);

function digits(value: unknown) {
  return String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^506(?=\d{8}$)/, '');
}

function platform() {
  const base = process.env.FOMENTA_API_URL?.trim().replace(/\/+$/, '');
  const token = process.env.WAITLIST_INGEST_TOKEN?.trim();
  return base && token ? { base, token } : null;
}

type Sent = { ok: boolean; data: Record<string, unknown> };

async function send(method: 'POST' | 'PATCH', path: string, body: object): Promise<Sent> {
  const api = platform();
  if (!api) {
    // Names only, never values: says which variable this deployment is missing.
    const missing = ['FOMENTA_API_URL', 'WAITLIST_INGEST_TOKEN'].filter(
      (name) => !process.env[name]?.trim(),
    );
    console.error('[waitlist] platform not configured', {
      missing,
      vercelEnv: process.env.VERCEL_ENV ?? null,
      deployment: process.env.VERCEL_URL ?? null,
    });
    // Only `next dev` pretends it worked; anywhere else the visitor sees the error instead of
    // believing a sign-up was saved when it was not.
    if (process.env.NODE_ENV === 'development') return { ok: true, data: { id: randomUUID() } };
    return { ok: false, data: {} };
  }
  const response = await fetch(`${api.base}/v1/waitlist${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${api.token}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  }).catch((error: unknown) => {
    console.error('[waitlist] platform unreachable', error);
    return null;
  });
  if (!response) return { ok: false, data: {} };
  if (!response.ok) console.error('[waitlist] platform answered', response.status);
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: response.ok, data };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const business = String(body?.business ?? '')
    .trim()
    .slice(0, 120);
  const whatsapp = digits(body?.whatsapp);
  // The main page asks for kind and province with the name; the older pages ask for them later.
  const kind = String(body?.kind ?? '');
  const province = String(body?.province ?? '');
  if (
    business.length < 2 ||
    !PHONE.test(whatsapp) ||
    !KINDS.has(kind) ||
    !PROVINCES.has(province)
  ) {
    return NextResponse.json({ code: 'invalid_waitlist_entry' }, { status: 422 });
  }
  const result = await send('POST', '', {
    businessName: business,
    whatsapp,
    source: 'landing',
  });
  const id = result.data.id;
  if (!result.ok || typeof id !== 'string') {
    return NextResponse.json({ code: 'waitlist_unavailable' }, { status: 502 });
  }
  if (kind || province) {
    // The request is already saved; details that fail to arrive are logged by send(), not fatal.
    await send('PATCH', `/${id}/details`, { kind: kind || null, province: province || null });
  }
  return NextResponse.json({ id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = String(body?.id ?? '');
  const kind = String(body?.kind ?? '');
  const province = String(body?.province ?? '');
  const locations = String(body?.locations ?? '');
  if (
    !/^[0-9a-f-]{36}$/.test(id) ||
    !KINDS.has(kind) ||
    !PROVINCES.has(province) ||
    !LOCATIONS.has(locations)
  ) {
    return NextResponse.json({ code: 'invalid_waitlist_details' }, { status: 422 });
  }
  const result = await send('PATCH', `/${id}/details`, {
    kind: kind || null,
    province: province || null,
    locations: locations || null,
  });
  if (!result.ok) return NextResponse.json({ code: 'waitlist_unavailable' }, { status: 502 });
  return NextResponse.json({ id });
}
