interface LeadEnv {
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  RESEND_API_KEY?: string;
  WEB3FORMS_ACCESS_KEY?: string;
}

interface CloudflarePagesContext {
  request: Request;
  env: LeadEnv;
}

const ALLOWED_INTERESTS = new Set([
  'Locales comerciales',
  'Consultorios',
  'Consultorios médicos',
  'Oficinas',
]);

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const { request, env } = context;

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
      return jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413);
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Formato inválido.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
  }

  // Honeypot anti-bot field: respond cleanly without dispatching email
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse({ ok: true, sent: true }, 200);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phoneRaw = typeof body.phone === 'string' ? body.phone.trim() : '';
  const interestRaw = typeof body.interest === 'string' ? body.interest.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return jsonResponse({ ok: false, error: 'Nombre inválido.' }, 400);
  }

  const digitsOnly = phoneRaw.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return jsonResponse({ ok: false, error: 'Teléfono inválido.' }, 400);
  }

  const interest = ALLOWED_INTERESTS.has(interestRaw) ? interestRaw : 'Locales comerciales';
  const phoneDisplay = phoneRaw.slice(0, 32);

  // Preferred option 1: Resend API with recipient kept strictly in server-side env
  if (env.RESEND_API_KEY && env.LEAD_TO_EMAIL) {
    const safeName = escapeHtml(name);
    const safePhone = escapeHtml(phoneDisplay);
    const safeInterest = escapeHtml(interest);
    const subject = `Nuevo prospecto Hemisferio Plaza · ${interest}`;

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.LEAD_FROM_EMAIL || 'Hemisferio Plaza <onboarding@resend.dev>',
          to: [env.LEAD_TO_EMAIL],
          subject,
          text: [
            'Nuevo prospecto registrado desde hemisferioplaza.com',
            '',
            `Nombre: ${name}`,
            `WhatsApp / Teléfono: ${phoneDisplay}`,
            `Espacio de interés: ${interest}`,
          ].join('\n'),
          html: [
            '<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#18181b;">',
            '<h2 style="margin:0 0 12px;font-size:18px;">Nuevo prospecto — Hemisferio Plaza</h2>',
            '<table style="width:100%;border-collapse:collapse;font-size:14px;">',
            `<tr><td style="padding:8px 0;color:#71717a;width:150px;">Nombre</td><td style="padding:8px 0;font-weight:600;">${safeName}</td></tr>`,
            `<tr><td style="padding:8px 0;color:#71717a;">WhatsApp / Teléfono</td><td style="padding:8px 0;font-weight:600;">${safePhone}</td></tr>`,
            `<tr><td style="padding:8px 0;color:#71717a;">Espacio de interés</td><td style="padding:8px 0;font-weight:600;">${safeInterest}</td></tr>`,
            '</table>',
            '</div>',
          ].join(''),
        }),
      });

      if (!resendRes.ok) {
        return jsonResponse({ ok: false, error: 'No se pudo enviar el correo.' }, 502);
      }

      return jsonResponse({ ok: true, sent: true }, 200);
    } catch {
      return jsonResponse({ ok: false, error: 'Error de conexión al enviar correo.' }, 502);
    }
  }

  // Option 2: Web3Forms proxy (destination email configured privately in Web3Forms)
  if (env.WEB3FORMS_ACCESS_KEY) {
    try {
      const web3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: env.WEB3FORMS_ACCESS_KEY,
          subject: `Nuevo prospecto Hemisferio Plaza · ${interest}`,
          from_name: 'Hemisferio Plaza Web',
          name,
          phone: phoneDisplay,
          interest,
          message: `Nombre: ${name}\nWhatsApp / Teléfono: ${phoneDisplay}\nEspacio de interés: ${interest}`,
        }),
      });

      if (!web3Res.ok) {
        return jsonResponse({ ok: false, error: 'No se pudo enviar el correo.' }, 502);
      }

      return jsonResponse({ ok: true, sent: true }, 200);
    } catch {
      return jsonResponse({ ok: false, error: 'Error de conexión al enviar correo.' }, 502);
    }
  }

  return jsonResponse({ ok: false, configured: false }, 503);
}

export async function onRequest(context: CloudflarePagesContext): Promise<Response> {
  if (context.request.method === 'POST') {
    return onRequestPost(context);
  }
  return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
}
