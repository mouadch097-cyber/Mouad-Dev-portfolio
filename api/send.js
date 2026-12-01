const { Resend } = require('resend');

// ------------------------------------------
// In-Memory Rate Limiter & Alert Throttling
// ------------------------------------------
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const ALERT_COOLDOWN_MS = 15 * 60 * 1000; // Max 1 alert per event type per 15 min

const ipBuckets = new Map();
const alertCooldowns = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim().length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function maskIp(ip) {
  if (!ip || ip === 'unknown') return 'unknown';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    return `${parts[0]}.${parts[1]}.x.x`;
  }
  return ip.slice(0, 10) + '...';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const timestamps = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipBuckets.set(ip, timestamps);
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  ipBuckets.set(ip, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

// ------------------------------------------
// Throttled Security Alert Dispatcher
// ------------------------------------------
async function notifySecurityEvent(eventType, ip, meta = '') {
  const now = Date.now();
  const lastSent = alertCooldowns.get(eventType) || 0;
  if (now - lastSent < ALERT_COOLDOWN_MS) return;
  alertCooldowns.set(eventType, now);

  const alertText = [
    `[Mouad.Dev Security Alert]`,
    `Event: ${eventType}`,
    `Source: ${maskIp(ip)}`,
    meta ? `Detail: ${meta}` : null,
    `Time: ${new Date(now).toISOString()}`
  ]
    .filter(Boolean)
    .join('\n');

  console.warn(alertText);

  const botToken = process.env.ALERT_TELEGRAM_BOT_TOKEN;
  const chatId = process.env.ALERT_TELEGRAM_CHAT_ID;
  if (botToken && chatId && typeof fetch === 'function') {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: alertText
        })
      });
    } catch (alertErr) {
      console.error('Security Telegram alert failed:', alertErr.message);
    }
  }
}

// ------------------------------------------
// Helper to escape HTML characters (XSS)
// ------------------------------------------
function escapeHtml(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function hasControlChars(str) {
  return /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(str);
}

function hasHeaderBreak(str) {
  return /[\r\n]/.test(str);
}

module.exports = async function handler(req, res) {
  const clientIp = getClientIp(req);

  // Strict CORS configuration (no *.vercel.app wildcard, no credentials)
  const origin = req.headers.origin || '';
  const prodOrigin = process.env.ALLOWED_ORIGIN || 'https://mouad-dev-portfolio.vercel.app';
  const devOrigins =
    process.env.VERCEL_ENV === 'production'
      ? []
      : [
          'http://localhost:3000',
          'http://localhost:5000',
          'http://127.0.0.1:5500',
          'http://localhost:5173',
          'http://127.0.0.1:8766'
        ];
  const allowedOrigins = [prodOrigin, ...devOrigins];

  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (origin) {
    if (!allowedOrigins.includes(origin)) {
      await notifySecurityEvent('DISALLOWED_CORS_ORIGIN', clientIp, 'Blocked untrusted Origin header');
      return res.status(403).json({
        success: false,
        error: 'Origin not allowed.'
      });
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', prodOrigin);
  }

  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.'
    });
  }

  // Rate limiting check (per IP)
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
    await notifySecurityEvent('RATE_LIMIT_EXCEEDED', clientIp, 'More than 5 contact attempts in 15m');
    return res.status(429).json({
      success: false,
      error: 'Too many requests. Please wait before sending another message.'
    });
  }

  // Parse body safely
  let body = req.body;
  if (typeof body === 'string') {
    if (body.length > 10000) {
      return res.status(413).json({
        success: false,
        error: 'Request payload is too large.'
      });
    }
    try {
      body = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request format.'
      });
    }
  }

  // Ensure body is a plain object (reject arrays, null, primitives)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid request payload.'
    });
  }

  // Reject unexpected extra fields
  const allowedKeys = new Set(['name', 'email', 'subject', 'message', 'website']);
  const incomingKeys = Object.keys(body);
  const unexpectedKeys = incomingKeys.filter((k) => !allowedKeys.has(k));
  if (unexpectedKeys.length > 0) {
    await notifySecurityEvent('UNEXPECTED_FIELDS', clientIp, `Count=${unexpectedKeys.length}`);
    return res.status(400).json({
      success: false,
      error: 'Unexpected fields in request.'
    });
  }

  // Honeypot anti-bot verification
  if (body.website !== undefined) {
    if (typeof body.website !== 'string' || body.website.trim().length > 0) {
      await notifySecurityEvent('BOT_HONEYPOT_TRIGGERED', clientIp, 'Honeypot field populated');
      return res.status(400).json({
        success: false,
        error: 'Submission rejected.'
      });
    }
  }

  const { name, email, subject, message } = body;

  // Strict type checks
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof subject !== 'string' ||
    typeof message !== 'string'
  ) {
    return res.status(400).json({
      success: false,
      error: 'All form fields must be valid text.'
    });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanSubject = subject.trim();
  const cleanMessage = message.trim();

  // Required & length bounds validation
  if (cleanName.length < 2 || cleanName.length > 80 || hasControlChars(cleanName)) {
    return res.status(400).json({
      success: false,
      error: 'Name must be between 2 and 80 characters.'
    });
  }

  if (
    cleanEmail.length < 5 ||
    cleanEmail.length > 120 ||
    hasHeaderBreak(cleanEmail) ||
    hasControlChars(cleanEmail)
  ) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid email address.'
    });
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid email address.'
    });
  }

  if (
    cleanSubject.length < 2 ||
    cleanSubject.length > 120 ||
    hasHeaderBreak(cleanSubject) ||
    hasControlChars(cleanSubject)
  ) {
    return res.status(400).json({
      success: false,
      error: 'Subject must be between 2 and 120 characters.'
    });
  }

  if (cleanMessage.length < 5 || cleanMessage.length > 2000 || hasControlChars(cleanMessage)) {
    return res.status(400).json({
      success: false,
      error: 'Message must be between 5 and 2000 characters.'
    });
  }

  // Ensure Resend API key is present in environment (never expose details to client)
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('Server configuration error: Email provider key is missing.');
    return res.status(500).json({
      success: false,
      error: 'Unable to send message right now. Please try again later.'
    });
  }

  try {
    const resend = new Resend(apiKey);

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeSubject = escapeHtml(cleanSubject);
    const safeMessage = escapeHtml(cleanMessage);

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>New Contact Message</title>
</head>
<body style="margin:0; padding:0; background-color:#071B3A; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#071B3A; padding:40px 20px;">
    <tr>
      <td align="center">

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#0D2954; border-radius:16px; overflow:hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.4); border: 1px solid #A855F7;">

          <tr>
            <td style="background: linear-gradient(135deg, #071B3A 0%, #0D2954 100%); padding:32px 32px 24px 32px; border-bottom: 2px solid #22C55E;">
              <h1 style="margin:0; font-size:26px; font-weight:700; color:#ffffff; letter-spacing:0.5px;">
                Mouad<span style="color:#22C55E;">.Dev</span>
              </h1>
              <p style="margin:8px 0 0 0; font-size:14px; color:#CBD5E1;">
                📬 New Contact Message
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px;">

              <div style="margin-bottom:24px;">
                <p style="margin:0 0 6px 0; font-size:12px; font-weight:600; color:#FACC15; text-transform:uppercase; letter-spacing:1.5px;">From</p>
                <p style="margin:0; font-size:16px; color:#FFFFFF;">
                  <strong>${safeName}</strong>
                </p>
                <a href="mailto:${safeEmail}" style="color:#22C55E; text-decoration:none; font-size:14px;">${safeEmail}</a>
              </div>

              <div style="margin-bottom:24px;">
                <p style="margin:0 0 6px 0; font-size:12px; font-weight:600; color:#FACC15; text-transform:uppercase; letter-spacing:1.5px;">Subject</p>
                <p style="margin:0; font-size:16px; color:#FFFFFF;">${safeSubject}</p>
              </div>

              <div style="margin-bottom:32px;">
                <p style="margin:0 0 6px 0; font-size:12px; font-weight:600; color:#FACC15; text-transform:uppercase; letter-spacing:1.5px;">Message</p>
                <div style="background-color:#071B3A; border-left:3px solid #A855F7; border-radius:8px; padding:20px; margin-top:8px;">
                  <p style="margin:0; font-size:15px; color:#FFFFFF; line-height:1.7; white-space:pre-wrap;">${safeMessage}</p>
                </div>
              </div>

              <div style="text-align:center; margin: 32px 0 8px 0;">
                <a href="mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent('Re: ' + cleanSubject)}"
                   style="display:inline-block; background-color:#22C55E; color:#071B3A; text-decoration:none; padding:14px 32px; border-radius:50px; font-weight:700; font-size:15px; letter-spacing:0.3px;">
                  Reply to ${safeName} ✉️
                </a>
              </div>

            </td>
          </tr>

          <tr>
            <td style="padding:20px 32px; background-color:#071B3A; border-top:1px solid rgba(255,255,255,0.12); text-align:center;">
              <p style="margin:0; font-size:12px; color:#CBD5E1;">
                Sent from
                <a href="https://mouad-dev-portfolio.vercel.app" style="color:#FACC15; text-decoration:none;">mouad-dev-portfolio.vercel.app</a>
              </p>
              <p style="margin:6px 0 0 0; font-size:11px; color:#94A3B8;">
                © ${new Date().getFullYear()} Mouad.Dev — Code · Build · Innovate
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
    `;

    const { data, error } = await resend.emails.send({
      from: 'Mouad.Dev <onboarding@resend.dev>',
      to: 'mouadch097@gmail.com',
      replyTo: cleanEmail,
      subject: `📩 Portfolio Contact — ${cleanSubject}`,
      html: htmlContent,
      text: `New message from: ${cleanName} (${cleanEmail})\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`
    });

    if (error) {
      console.error('Resend API failure:', error.name || 'unknown_error');
      await notifySecurityEvent('EMAIL_PROVIDER_ERROR', clientIp, 'Resend returned an error');
      return res.status(502).json({
        success: false,
        error: 'Unable to send message right now. Please try again later.'
      });
    }

    return res.status(200).json({
      success: true,
      id: data ? data.id : null
    });
  } catch (err) {
    console.error('Unexpected contact API error:', err.message);
    await notifySecurityEvent('API_UNEXPECTED_ERROR', clientIp, 'Unhandled handler exception');
    return res.status(500).json({
      success: false,
      error: 'Unable to send message right now. Please try again later.'
    });
  }
};
