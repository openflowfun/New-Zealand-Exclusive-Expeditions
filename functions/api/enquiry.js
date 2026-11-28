/**
 * Cloudflare Pages Function: POST /api/enquiry
 * Receives website enquiries and emails them to NZEE via Resend (https://resend.com).
 * Nothing is stored. Data goes straight from the visitor to the business inbox.
 *
 * Environment variables (Cloudflare Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY     (secret)   Resend API key
 *   ENQUIRY_TO         (text)     inbox that receives enquiries, e.g. concierge@nzee.co.nz
 *   ENQUIRY_FROM       (text)     verified sender, e.g. "NZEE Website <enquiries@nzee.co.nz>"
 *   TURNSTILE_SECRET   (secret)   optional, Cloudflare Turnstile secret key
 *   SEND_AUTOREPLY     (text)     "true" to send a confirmation email to the guest
 */

const MAX_BODY = 40_000;
const LABELS = {
  formType: 'Enquiry type', fullName: 'Full name', contactName: 'Contact name', company: 'Company / agency',
  website: 'Website', role: 'Role', email: 'Email', phone: 'Contact number', country: 'Country of residence',
  contactMethod: 'Preferred contact method', advisor: 'Travel advisor / agency', arrivalDate: 'Arrival date',
  departureDate: 'Departure date', travelDates: 'Preferred travel dates', adults: 'Adults', children: 'Children',
  vehicle: 'Preferred vehicle category', arrivalAirport: 'Arrival airport', itinerary: 'Proposed itinerary',
  services: 'Required services', securityLevel: 'Security / protection requirements', securityNotes: 'Security notes',
  languages: 'Language requirements', languageOther: 'Other languages', dietary: 'Cultural / religious / dietary',
  additional: 'Additional information', partnerType: 'Type of business', volume: 'Estimated NZ guests per year',
  clientProfile: 'Typical client profile', servicesOfInterest: 'Services of interest', topic: 'Subject',
  message: 'Message', page: 'Submitted from', privacyConsent: 'Privacy consent'
};

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v) => (Array.isArray(v) ? v.map(clean).join(', ') : String(v ?? '').slice(0, 5000).trim());
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export async function onRequestPost({ request, env }) {
  try {
    const len = Number(request.headers.get('content-length') || 0);
    if (len > MAX_BODY) return json({ error: 'Enquiry too large.' }, 413);
    const data = await request.json().catch(() => null);
    if (!data || typeof data !== 'object') return json({ error: 'Invalid request.' }, 400);

    // Honeypot: bots fill hidden fields. Pretend success.
    if (clean(data.company_website)) return json({ ok: true });

    const name = clean(data.fullName || data.contactName);
    const email = clean(data.email);
    if (!name || !isEmail(email)) return json({ error: 'Please provide your name and a valid email address.' }, 422);
    if (clean(data.privacyConsent) !== 'yes') return json({ error: 'Privacy consent is required.' }, 422);

    // Optional Cloudflare Turnstile verification
    if (env.TURNSTILE_SECRET) {
      const token = clean(data['cf-turnstile-response']);
      const fd = new FormData();
      fd.append('secret', env.TURNSTILE_SECRET);
      fd.append('response', token);
      fd.append('remoteip', request.headers.get('CF-Connecting-IP') || '');
      const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: fd }).then((r) => r.json());
      if (!v.success) return json({ error: 'Verification failed. Please refresh and try again.' }, 403);
    }

    if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) {
      return json({ error: 'Email delivery is not configured yet.' }, 503);
    }

    const type = clean(data.formType) || 'Website enquiry';
    const rows = Object.keys(LABELS)
      .filter((k) => k !== 'formType' && clean(data[k]))
      .map((k) => `<tr><td style="padding:10px 16px;border-bottom:1px solid #eee;color:#8a7442;font:600 11px/1.4 Arial;letter-spacing:.12em;text-transform:uppercase;vertical-align:top;width:34%">${esc(LABELS[k])}</td><td style="padding:10px 16px;border-bottom:1px solid #eee;font:15px/1.55 Georgia,serif;color:#1b1a17;white-space:pre-wrap">${esc(clean(data[k]))}</td></tr>`)
      .join('');
    const html = `<div style="background:#f5f1e8;padding:32px 12px"><table role="presentation" style="max-width:640px;margin:0 auto;background:#fff;border-collapse:collapse;border:1px solid #e6dcc6">
      <tr><td colspan="2" style="background:#0b0b0c;padding:26px 24px;color:#e6ce97;font:400 22px Georgia,serif;letter-spacing:.08em">NEW ZEALAND EXCLUSIVE EXPEDITIONS<div style="font:600 11px Arial;letter-spacing:.3em;color:#c8a96a;margin-top:8px">${esc(type.toUpperCase())}</div></td></tr>
      ${rows}
      <tr><td colspan="2" style="padding:16px;font:12px Arial;color:#888">Received ${new Date().toUTCString()} · Reply directly to this email to respond to ${esc(name)}.</td></tr></table></div>`;
    const text = Object.keys(LABELS).filter((k) => clean(data[k])).map((k) => `${LABELS[k]}: ${clean(data[k])}`).join('\n');

    const send = (payload) => fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const res = await send({
      from: env.ENQUIRY_FROM,
      to: env.ENQUIRY_TO.split(',').map((s) => s.trim()),
      reply_to: email,
      subject: `${type}: ${name}${data.country ? ' (' + clean(data.country) + ')' : ''}`,
      html, text
    });
    if (!res.ok) return json({ error: 'Email delivery failed.' }, 502);

    if (String(env.SEND_AUTOREPLY) === 'true') {
      const first = esc(name.split(' ')[0]);
      await send({
        from: env.ENQUIRY_FROM, to: [email], reply_to: env.ENQUIRY_TO.split(',')[0].trim(),
        subject: 'Thank you for your enquiry · New Zealand Exclusive Expeditions',
        html: `<div style="background:#0b0b0c;padding:40px 16px"><div style="max-width:560px;margin:0 auto;color:#f5f1e8;font:16px/1.7 Georgia,serif"><p style="color:#e6ce97;letter-spacing:.14em;font-size:18px">NEW ZEALAND EXCLUSIVE EXPEDITIONS</p><p>Dear ${first},</p><p>Thank you for your enquiry. It has been received in confidence, and a member of our team will respond personally, typically within one business day.</p><p>Kind regards,<br>The NZEE Team<br><span style="color:#c8a96a;font-style:italic">Exceptional journeys. Uncompromising standards. Absolute discretion.</span></p></div></div>`
      }).catch(() => {});
    }
    return json({ ok: true });
  } catch (err) {
    return json({ error: 'Unexpected error.' }, 500);
  }
}

export const onRequestGet = () => json({ error: 'Method not allowed' }, 405);
