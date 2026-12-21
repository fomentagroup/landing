import { NextResponse } from 'next/server';

/**
 * Promoter waitlist sign-ups. Each one is validated here and forwarded to the Fomenta platform API,
 * which keeps drivers apart from the businesses of /api/waitlist. It uses the same two server-only
 * variables, FOMENTA_API_URL and WAITLIST_INGEST_TOKEN. Nothing about the person is ever logged.
 */

const PHONE = /^[245678]\d{7}$/;

async function save(entry: { name: string; whatsapp: string }): Promise<boolean> {
  const base = process.env.FOMENTA_API_URL?.trim().replace(/\/+$/, '');
  const token = process.env.WAITLIST_INGEST_TOKEN?.trim();
  if (!base || !token) {
    console.error('[promotores] platform not configured', { base: !!base, token: !!token });
    // Only `next dev` pretends it worked; anywhere else the driver sees the error instead of
    // believing a place was saved when it was not.
    return process.env.NODE_ENV === 'development';
  }
  const response = await fetch(`${base}/v1/promoter-waitlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ...entry, source: 'landing' }),
    signal: AbortSignal.timeout(10_000),
  }).catch((error: unknown) => {
    console.error('[promotores] platform unreachable', error instanceof Error ? error.name : '');
    return null;
  });
  if (response && !response.ok) console.error('[promotores] platform answered', response.status);
  return response?.ok ?? false;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = String(body?.name ?? '').trim();
  const whatsapp = String(body?.whatsapp ?? '')
    .replace(/\D/g, '')
    .replace(/^506(?=\d{8}$)/, '');
  if (name.length < 2 || name.length > 120 || !PHONE.test(whatsapp)) {
    return NextResponse.json({ code: 'invalid_promoter_entry' }, { status: 422 });
  }
  if (!(await save({ name, whatsapp }))) {
    return NextResponse.json({ code: 'promoter_waitlist_unavailable' }, { status: 502 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
