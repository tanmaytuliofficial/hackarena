import {
  checkRateLimit,
  claimIdempotencyKey,
  fetchWithTimeout,
  getClientIp,
  logEvent,
  type EdgeEnv,
} from '../_lib/edgeUtils';

interface CheckoutEnv extends EdgeEnv {
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
}

// Authoritative server-side pricing in paise (never trust client-supplied amounts)
const PLAN_PRICES_PAISE: Record<string, { amount: number; label: string }> = {
  featured: { amount: 99900, label: 'Featured Listing (7 days)' },
  spotlight: { amount: 299900, label: 'Spotlight Launch (7 days)' },
};

export async function onRequestPost(context: { request: Request; env: CheckoutEnv }) {
  const env = context.env || {};
  const ip = getClientIp(context.request);

  const rl = await checkRateLimit(env, `checkout:${ip}`, 10, 60);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: 'Too many requests. Please wait a moment.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return new Response(
      JSON.stringify({
        error: 'Payments are not enabled yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const idempotencyKey = context.request.headers.get('Idempotency-Key')?.trim() || '';
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return new Response(JSON.stringify({ error: 'Missing valid Idempotency-Key header' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { plan?: string; eventTitle?: string; contact?: string } = {};
  try {
    body = (await context.request.json()) as typeof body;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const plan = PLAN_PRICES_PAISE[String(body.plan || '').toLowerCase()];
  if (!plan) {
    return new Response(JSON.stringify({ error: 'Invalid listing plan' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const claim = await claimIdempotencyKey(env, `rzp:${idempotencyKey}`, 86400);
  if (!claim.claimed) {
    logEvent('warn', 'checkout.duplicate_blocked', { ip, plan: body.plan });
    return new Response(JSON.stringify({ error: 'Duplicate payment request blocked.' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
    const orderRes = await fetchWithTimeout(
      'https://api.razorpay.com/v1/orders',
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: plan.amount,
          currency: 'INR',
          receipt: `hr-${Date.now().toString(36)}`,
          notes: {
            plan: String(body.plan || ''),
            eventTitle: String(body.eventTitle || '').slice(0, 120),
            contact: String(body.contact || '').slice(0, 80),
          },
        }),
      },
      7000
    );

    if (!orderRes.ok) {
      const errText = await orderRes.text();
      logEvent('error', 'checkout.razorpay_error', { status: orderRes.status, errText: errText.slice(0, 200) });
      return new Response(JSON.stringify({ error: 'Could not create payment order.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const order = (await orderRes.json()) as { id: string; amount: number; currency: string };
    logEvent('info', 'checkout.order_created', { orderId: order.id, amount: order.amount, plan: body.plan });

    return new Response(
      JSON.stringify({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: env.RAZORPAY_KEY_ID,
        label: plan.label,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    logEvent('error', 'checkout.exception', {
      message: err instanceof Error ? err.message : 'unknown',
    });
    return new Response(JSON.stringify({ error: 'Payment gateway timed out.' }), {
      status: 504,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
