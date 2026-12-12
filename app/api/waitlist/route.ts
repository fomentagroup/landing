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
  const base = process.env.FOMENTA_API_URL?.replace(/\/+$/, '');
  const token = process.env.WAITLIST_INGEST_TOKEN;
  return base && token ? { base, token } : null;
}

type Sent = { ok: boolean; data: Record<string, unknown> };

async function send(method: 'POST' | 'PATCH', path: string, body: object): Promise<Sent> {
  const api = platform();
  if (!api) {
    console.info('[waitlist] platform not configured', method, path, JSON.stringify(body));
    return { ok: true, data: { id: randomUUID() } };
  }
  const response = await fetch(`${api.base}/v1/waitlist${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${api.token}` },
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
  if (business.length < 2 || !PHONE.test(whatsapp)) {
    return NextResponse.json({ code: 'invalid_waitlist_entry' }, { status: 422 });
  }
  const result = await send('POST', '', {
    businessName: business,
    whatsapp,
    source: 'landing',
  });
  if (!result.ok || typeof result.data.id !== 'string') {
    return NextResponse.json({ code: 'waitlist_unavailable' }, { status: 502 });
  }
  return NextResponse.json({ id: result.data.id }, { status: 201 });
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
