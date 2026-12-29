// Server only. Talks to PayPal with the keys saved in Vercel.
import { createAdminClient } from './supabase/server';

export const paypalMode = () => (process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox');
export const paypalKeysSet = () =>
  Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);

const base = () =>
  process.env.PAYPAL_API_BASE ||
  (paypalMode() === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com');

async function accessToken() {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('PayPal did not accept the keys');
  return (await res.json()).access_token;
}

export async function paypal(method, path, body, requestId) {
  const res = await fetch(`${base()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(requestId && { 'PayPal-Request-Id': requestId })
    },
    ...(body !== undefined && { body: typeof body === 'string' ? body : JSON.stringify(body) }),
    cache: 'no-store'
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const err = new Error(json.details?.[0]?.description || json.message || 'PayPal error');
    err.issue = json.details?.[0]?.issue;
    err.status = res.status;
    console.error('PayPal', method, path.split('?')[0], res.status, err.issue || json.name, json.debug_id);
    throw err;
  }
  return json;
}

// Plan and webhook IDs, saved by the "Set up PayPal" button in the admin panel
export async function getPaypalSettings() {
  const { data } = await createAdminClient()
    .from('site_settings')
    .select('value')
    .eq('key', `paypal_${paypalMode()}`)
    .maybeSingle();
  return data?.value || {};
}

export async function savePaypalSettings(value) {
  const { error } = await createAdminClient()
    .from('site_settings')
    .upsert({ key: `paypal_${paypalMode()}`, value });
  if (error) throw new Error(error.message);
}

export const approvalLink = (obj) =>
  obj.links?.find((l) => l.rel === 'payer-action' || l.rel === 'approve')?.href;
