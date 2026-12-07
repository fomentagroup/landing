import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';

/**
 * Waitlist sign-ups. There is no waitlist store in the platform yet, so an entry is validated
 * here and forwarded as JSON to WAITLIST_WEBHOOK_URL (a sheet, a CRM, a Slack workflow) when it is
 * set; without it the entry is only logged, which is enough for local development.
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

async function forward(event: Record<string, unknown>) {
  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) {
    console.info('[waitlist]', JSON.stringify(event));
    return true;
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
  }).catch(() => null);
  return Boolean(response?.ok);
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
  const id = randomUUID();
  const ok = await forward({
    type: 'waitlist.reserved',
    id,
    business,
    whatsapp: `+506${whatsapp}`,
    at: new Date().toISOString(),
  });
  if (!ok) return NextResponse.json({ code: 'waitlist_unavailable' }, { status: 502 });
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
  await forward({
    type: 'waitlist.detailed',
    id,
    kind,
    province,
    locations,
    at: new Date().toISOString(),
  });
  return NextResponse.json({ id });
}
