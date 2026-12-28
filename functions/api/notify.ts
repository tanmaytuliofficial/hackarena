import {
  checkRateLimit,
  fetchWithTimeout,
  getClientIp,
  logEvent,
  type EdgeEnv,
} from '../_lib/edgeUtils';

interface NotifyEnv extends EdgeEnv {
  TELEGRAM_BOT_TOKEN?: string;
}

/** Send a free Telegram deadline reminder when TELEGRAM_BOT_TOKEN is configured on the server. */
export async function onRequestPost(context: { request: Request; env: NotifyEnv }) {
  const env = context.env || {};
  const ip = getClientIp(context.request);

  const rl = await checkRateLimit(env, `notify:${ip}`, 10, 60);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: 'Too many requests. Try again shortly.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!env.TELEGRAM_BOT_TOKEN) {
    return new Response(
      JSON.stringify({
        error: 'Automated Telegram reminders are not configured on the server yet.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: { chatId?: string; message?: string } = {};
  try {
    body = (await context.request.json()) as typeof body;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const chatId = String(body.chatId || '').trim();
  const message = String(body.message || '').trim().slice(0, 1000);
  if (!/^-?\d{5,20}$/.test(chatId) || !message) {
    return new Response(JSON.stringify({ error: 'Valid Telegram chat ID and message required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          disable_web_page_preview: false,
        }),
      },
      5000
    );

    if (!res.ok) {
      logEvent('warn', 'notify.telegram_failed', { status: res.status });
      return new Response(JSON.stringify({ error: 'Telegram rejected the message.' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    logEvent('info', 'notify.telegram_sent', { chatIdLength: chatId.length });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Telegram notification timed out.' }), {
      status: 504,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
