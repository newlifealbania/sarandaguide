import { NextResponse } from 'next/server';
import { expireLapsedSubscriptions } from '../../../../lib/payments';

export const dynamic = 'force-dynamic';

// Vercel runs this once a day (see vercel.json). It only ends plans that are already over,
// so it does no harm if anyone else calls it.
export async function GET() {
  try {
    return NextResponse.json({ ended: await expireLapsedSubscriptions() });
  } catch (e) {
    console.error('Daily plan check failed:', e.message);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
