// Turns a website contact-form submission into a Follow Up Boss lead event.
// Host-agnostic: takes a Request, an env object and a fetch function.
// Docs: https://docs.followupboss.com/reference/events-post

const FUB_EVENTS_URL = 'https://api.followupboss.com/v1/events';
const SOURCE = 'A&C Creative Management website';

const GOALS = ['Buy a home', 'Sell my home', 'Buy and sell'];
const TIMELINES = ['0-3 months', '3-6 months', '6-12 months', 'Just exploring', 'Just curious'];

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function clean(value, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return await request.json();
  const form = await request.formData();
  return Object.fromEntries(form.entries());
}

export async function handleLead(request, env, fetchImpl = fetch) {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'Method not allowed' });

  const apiKey = env.FUB_API_KEY;
  if (!apiKey) return json(500, { ok: false, error: 'Lead service is not configured' });

  let data;
  try {
    data = await readBody(request);
  } catch {
    return json(400, { ok: false, error: 'Could not read the form' });
  }

  // Honeypot: real visitors never see or fill this field. Pretend success for bots.
  if (clean(data.company)) return json(200, { ok: true });

  const firstName = clean(data.first_name, 80);
  const lastName = clean(data.last_name, 80);
  const email = clean(data.email, 200);
  const phone = clean(data.phone, 40);
  const goal = GOALS.includes(data.goal) ? data.goal : GOALS[0];
  const timeline = TIMELINES.includes(data.timeline) ? data.timeline : 'Not given';
  const smsConsent = data.sms_consent === 'yes';
  // Optional details sent by the Buyers and Sellers page forms.
  const extras = [
    ['Page', clean(data.page, 40)],
    ['Price range', clean(data.price_range, 80)],
    ['Areas', clean(data.areas, 300)],
    ['Property address', clean(data.address, 300)],
    ['Listed now', clean(data.listing_status, 80)],
  ].filter(([, value]) => value);

  const missing = [];
  if (!firstName) missing.push('first name');
  if (!lastName) missing.push('last name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push('a valid email');
  if (phone.replace(/\D/g, '').length < 10) missing.push('a valid mobile number');
  if (missing.length) return json(400, { ok: false, error: 'Please enter ' + missing.join(', ') + '.' });

  const tags = ['Website lead', 'A&C website'];
  if (goal !== 'Sell my home') tags.push('Buyer');
  if (goal !== 'Buy a home') tags.push('Seller');
  if (smsConsent) tags.push('SMS consent');

  const event = {
    source: SOURCE,
    system: 'AC-Website',
    type: goal === 'Sell my home' ? 'Seller Inquiry' : 'General Inquiry',
    message: [
      `Goal: ${goal}`,
      `Timeline: ${timeline}`,
      ...extras.map(([label, value]) => `${label}: ${value}`),
      `Calls/texts consent: ${smsConsent ? 'Yes, checked on ' + new Date().toISOString() : 'Not given'}`,
    ].join('\n'),
    person: {
      firstName,
      lastName,
      emails: [{ value: email }],
      phones: [{ value: phone, type: 'mobile' }],
      tags,
    },
  };

  const headers = {
    'content-type': 'application/json',
    authorization: 'Basic ' + btoa(apiKey + ':'),
  };
  // Optional: Follow Up Boss asks integrations to register for an X-System key.
  if (env.FUB_SYSTEM && env.FUB_SYSTEM_KEY) {
    headers['X-System'] = env.FUB_SYSTEM;
    headers['X-System-Key'] = env.FUB_SYSTEM_KEY;
  }

  let res;
  try {
    res = await fetchImpl(FUB_EVENTS_URL, { method: 'POST', headers, body: JSON.stringify(event) });
  } catch {
    return json(502, { ok: false, error: 'Could not reach the lead service' });
  }

  // 200/201 = lead created or updated; 204 = accepted but ignored by a lead-flow rule.
  if (res.status >= 200 && res.status < 300) return json(200, { ok: true });

  console.error('Follow Up Boss error', res.status, await res.text().catch(() => ''));
  return json(502, { ok: false, error: 'The lead service returned an error' });
}
