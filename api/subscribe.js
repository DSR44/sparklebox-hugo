export const config = {
  runtime: 'edge',
};

import {
  createAccessToken,
  accessCookieHeader,
} from '../lib/architecture-auth.js';
import { sanctuaryWelcomeHtml } from './welcome-signup.js';

const SANCTUARY_SEGMENT_ID =
  process.env.RESEND_AUDIENCE_ID ||
  process.env.RESEND_SEGMENT_ID ||
  '4d762c64-084a-4cf1-9ad9-697e91226ec9';

const ARCHITECTURE_SEGMENT_ID =
  process.env.RESEND_ARCHITECTURE_SEGMENT_ID ||
  '3a8cb3e9-805d-4344-b92e-1bfc12c80652';

const CONFIRMED_SEGMENT_ID =
  process.env.RESEND_CONFIRMED_SEGMENT_ID ||
  'c466577a-b305-43cb-80ac-f7aa51f76e2a';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
};

async function resendFetch(apiKey, path, options = {}) {
  return fetch(`https://api.resend.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
}

async function addContactToSegment(apiKey, email, segmentId) {
  const contactRes = await resendFetch(apiKey, '/contacts', {
    method: 'POST',
    body: JSON.stringify({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    }),
  });

  await contactRes.json();

  await resendFetch(
    apiKey,
    `/contacts/${encodeURIComponent(email)}/segments/${segmentId}`,
    { method: 'POST' }
  );
}

async function sanctuaryMembership(apiKey, email) {
  const res = await resendFetch(
    apiKey,
    `/contacts/${encodeURIComponent(email)}/segments`
  );
  if (res.status === 404) return { member: false, joinedAt: 0 };
  if (!res.ok) return { member: false, joinedAt: 0 };
  const data = await res.json();
  const match = (data.data || []).find((segment) => segment.id === SANCTUARY_SEGMENT_ID);
  if (!match) return { member: false, joinedAt: 0 };
  const joinedAt =
    Date.parse(
      String(match.created_at || '')
        .replace(' ', 'T')
        .replace(/\+00$/, '+00:00')
    ) || 0;
  return { member: true, joinedAt };
}

function recentlyJoined(joinedAt) {
  return joinedAt > 0 && Date.now() - joinedAt < 2 * 60 * 60 * 1000;
}

async function sendSanctuaryWelcome(apiKey, email, includeGuide = false) {
  return resendFetch(apiKey, '/emails', {
    method: 'POST',
    headers: { 'Idempotency-Key': `sb-welcome/${email}` },
    body: JSON.stringify({
      from: 'Elle Vida <Elle_Vida@sparklebox.blog>',
      reply_to: 'Elle_Vida@sparklebox.blog',
      to: email,
      subject: 'Welcome to Sparklebox',
      html: sanctuaryWelcomeHtml(includeGuide),
    }),
  });
}

async function sendGuideEmail(apiKey, email) {
    // The gift box promises the guide by email. A NEW subscriber gets it inside the welcome, but an
    // EXISTING member never sees a welcome again (firstSignup is false) — so they signed up for a
    // guide and received nothing. This delivers just the guide, once, keyed per address.
    return resendFetch(apiKey, '/emails', {
      method: 'POST',
      headers: { 'Idempotency-Key': `sb-guide/${email}` },
      body: JSON.stringify({
        from: 'Elle Vida <Elle_Vida@sparklebox.blog>',
        reply_to: 'Elle_Vida@sparklebox.blog',
        to: email,
        subject: 'Your one-page guide — Somatic Resets by State',
        html: `<div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#FBF7EC;color:#33302E;">
  <div style="background:#07162C;padding:22px 30px;text-align:center;">
    <div style="font-size:20px;letter-spacing:5px;color:#F8F1DC;">SPARKLEBOX</div>
    <div style="font-style:italic;font-size:13px;color:#A8CEE0;padding-top:6px;">Somatic Resets by State</div>
  </div>
  <div style="padding:28px 34px;font-size:16px;line-height:1.75;">
    <p style="margin:0 0 16px 0;">Here is the guide you asked for &mdash; eleven practices on one page, sorted by how your body feels right now.</p>
    <p style="margin:0 0 16px 0;">Find your state, take that reset. Each one starts in under a minute, and none of them need a mat, a class or a good mood.</p>
    <p style="margin:0 0 22px 0;">You are already on the list, so nothing else is required from you. The Sunday letter keeps coming.</p>
    <p style="margin:0 0 4px 0;text-align:center;">
      <a href="https://www.sparklebox.blog/downloads/somatic-resets-by-state.pdf" style="display:inline-block;background:#07162C;color:#F8F1DC;font-size:15px;letter-spacing:1px;text-decoration:none;padding:13px 30px;border-radius:999px;border:1px solid #E9C785;">Open the guide &rarr;</a>
    </p>
    <p style="margin:18px 0 0 0;font-style:italic;color:#2A2140;">Elle Vida</p>
  </div>
  <div style="padding:0 34px 26px 34px;font-size:12px;line-height:1.7;color:#8A7B4F;text-align:center;">
    Perception is creation. Light waits for an open eye.<br>
    <a href="https://www.sparklebox.blog" style="color:#8A7B4F;">sparklebox.blog</a> &middot;
    <a href="mailto:Elle_Vida@sparklebox.blog?subject=Unsubscribe" style="color:#8A7B4F;">Unsubscribe</a>
  </div>
</div>`,
      }),
    });
  }

  async function sendSignupEvent(apiKey, email) {
  return resendFetch(apiKey, '/events/send', {
    method: 'POST',
    headers: { 'Idempotency-Key': `sb.signup/${email}` },
    body: JSON.stringify({
      event: 'sb.signup',
      email,
    }),
  });
}

function architectureWelcomeHtml(readUrl) {
  return `
<div style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:600px;margin:0 auto;background:#0a0118;color:#f1f5f9;">
  <div style="padding:36px 24px 20px;text-align:center;border-bottom:2px solid #22d3ee;">
    <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#22d3ee;">The Architecture</p>
    <h1 style="color:#f1f5f9;font-size:24px;margin:0;letter-spacing:2px;">You're in · The Layered Tree</h1>
    <p style="color:#818cf8;font-size:12px;margin:10px 0 0 0;letter-spacing:1px;">by Elle Vida · Sparklebox</p>
  </div>
  <div style="padding:32px 24px;">
    <p style="font-size:16px;line-height:1.75;color:#94a3b8;margin:0 0 16px 0;">Thank you for going deeper. You already know what Sparklebox shares openly — this is the architecture beneath it. The full series lives on Sparklebox: one introduction, then six layers, read here as they arrive.</p>
    <p style="font-size:16px;line-height:1.75;color:#94a3b8;margin:0 0 16px 0;">Start with the introduction — a short letter before Layer One. Then six layers: the map behind <em>Perception is Creation</em>.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="${readUrl}" style="display:inline-block;background:linear-gradient(135deg,#22d3ee,#6366f1);color:#fff;text-decoration:none;padding:14px 26px;border-radius:8px;font-weight:600;font-size:16px;">Read the introduction →</a>
    </p>
    <p style="font-size:14px;line-height:1.65;color:#64748b;margin:0;">You will also receive Sparklebox post alerts — new transmissions by email with a link to read here.</p>
    <p style="font-size:16px;color:#ec4899;font-weight:600;margin:20px 0 0;">Elle Vida</p>
  </div>
  <div style="background:#1a0a2e;padding:20px 24px;text-align:center;">
    <p style="font-size:12px;color:#64748b;margin:0;"><a href="https://www.sparklebox.blog/the-architecture/" style="color:#22d3ee;text-decoration:none;">The Layered Tree</a> · <a href="https://www.sparklebox.blog" style="color:#8b5cf6;text-decoration:none;">sparklebox.blog</a></p>
  </div>
</div>`;
}


const SIGNUP_HOSTS = new Set(['sparklebox.blog', 'www.sparklebox.blog']);

function cleanPage(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    const u = new URL(raw.split('?')[0].slice(0, 300));
    if (!SIGNUP_HOSTS.has(u.hostname)) return '';
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    if (!u.pathname.startsWith('/') || u.pathname.includes('..')) return '';
    return 'https://' + u.hostname + u.pathname;
  } catch (e) {
    return '';
  }
}

const SOURCE_RE = /^(direct|utm:[A-Za-z0-9._%+-]{1,64}|ref:[a-z0-9.-]{1,80})$/;

function cleanSource(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const s = raw.trim();
  return SOURCE_RE.test(s) ? s : '';
}

async function rememberAttribution(apiKey, email, page, source) {
  const clean = cleanPage(page);
  const cleanSrc = cleanSource(source);
  if (!clean && !cleanSrc) return;
  try {
    const existing = await resendFetch(apiKey, '/contacts/' + encodeURIComponent(email));
    const data = await existing.json();
    const props = (data && data.properties) || {};
    const patch = {};
    if (clean && !props.signup_page) patch.signup_page = clean;
    if (cleanSrc && !props.signup_source) patch.signup_source = cleanSrc;
    if (!Object.keys(patch).length) return;
    await resendFetch(apiKey, '/contacts/' + encodeURIComponent(email), {
      method: 'PATCH',
      body: JSON.stringify({ properties: patch }),
    });
  } catch (e) {
    /* attribution must not block the signup */
  }
}

async function addConfirmedSignup(apiKey, email, page) {
  if (!cleanPage(page)) return;
  try {
    await addContactToSegment(apiKey, email, CONFIRMED_SEGMENT_ID);
  } catch (e) {
    /* confirmed-list membership must not block the signup */
  }
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: CORS,
    });
  }

  try {
    const body = await req.json();
    const email = (body.email || '').trim().toLowerCase();
    const page = typeof body.page === 'string' ? body.page : '';
    const attribution = typeof body.attribution === 'string' ? body.attribution : '';
    const source =
      body.source === 'architecture'
        ? 'architecture'
        : body.source === 'seen'
          ? 'seen'
          : 'sanctuary';

    if (!email || !email.includes('@')) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), {
        status: 400,
        headers: CORS,
      });
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 500,
        headers: CORS,
      });
    }

    if (source === 'architecture') {
      // Manal, 2026-12-22: the series is over, so this page is now a REGULAR Sparklebox signup.
      // Membership is read BEFORE the segment add, or firstSignup is always false and the welcome
      // never sends (the sanctuary branch reads it first for exactly this reason).
      const membership = await sanctuaryMembership(RESEND_API_KEY, email);
      const firstSignup = !membership.member;
      const retryRecentSignup = membership.member && recentlyJoined(membership.joinedAt);

      await addContactToSegment(RESEND_API_KEY, email, ARCHITECTURE_SEGMENT_ID);
      await addContactToSegment(RESEND_API_KEY, email, SANCTUARY_SEGMENT_ID);

      const env = {
        ARCHITECTURE_ACCESS_SECRET: process.env.ARCHITECTURE_ACCESS_SECRET,
        RESEND_API_KEY,
        VERCEL: process.env.VERCEL,
      };
      const token = await createAccessToken(email, env);
      const readPath = '/the-architecture/read/intro/';
      const readUrl = `https://www.sparklebox.blog/the-architecture/unlock/?next=${encodeURIComponent(readPath)}`;

      // Same welcome and same sb.signup event as the popup, so an architecture signup now lands
      // in the regular flow. sendSanctuaryWelcome carries Idempotency-Key sb-welcome/{email},
      // so nobody can receive it twice.
      if (firstSignup || retryRecentSignup) {
        const welcomeRes = await sendSanctuaryWelcome(RESEND_API_KEY, email);
        const welcomeData = await welcomeRes.json();
        if (!welcomeData.id) {
          return new Response(
            JSON.stringify({ error: welcomeData.message || welcomeData.error || 'Could not send the welcome email' }),
            { status: 502, headers: CORS }
          );
        }

        const eventRes = await sendSignupEvent(RESEND_API_KEY, email);
        const eventData = await eventRes.json();
        if (eventData.object !== 'event' || eventData.event !== 'sb.signup') {
          return new Response(
            JSON.stringify({ error: eventData.message || eventData.error || 'Could not record the signup event' }),
            { status: 502, headers: CORS }
          );
        }
      }

      await rememberAttribution(RESEND_API_KEY, email, page, attribution);
      await addConfirmedSignup(RESEND_API_KEY, email, page);
      return new Response(
        JSON.stringify({
          status: 'subscribed',
          email,
          series: 'architecture',
          blog_alerts: true,
          redirect: readUrl,
        }),
        {
          status: 200,
          headers: {
            ...CORS,
            'Set-Cookie': accessCookieHeader(token, env),
          },
        }
      );
    }

    if (source === 'seen') {
      // Manal, 2026-12-22: a Seen signup got its result email and then heard nothing. It now fires
      // sb.signup so the Day 3 + Day 7 sequence applies, and lands in confirmed (Sunday letter).
      // Membership is read BEFORE the segment add, so firstSignup is meaningful — read it after and
      // the event never fires, silently.
      const membership = await sanctuaryMembership(RESEND_API_KEY, email);
      const firstSignup = !membership.member;
      const retryRecentSignup = membership.member && recentlyJoined(membership.joinedAt);

      await addContactToSegment(RESEND_API_KEY, email, SANCTUARY_SEGMENT_ID);
      await rememberAttribution(RESEND_API_KEY, email, page, attribution);
      await addConfirmedSignup(RESEND_API_KEY, email, page);

      // Manal, 2026-12-22: NO welcome for Seen. They already receive their Perception Mirror result at
      // the same moment, and two emails at once reads as spam. They still fire sb.signup (Day 3 + Day 7)
      // and are added to confirmed above, so they receive the Sunday letter.
      if (firstSignup || retryRecentSignup) {
        const eventRes = await sendSignupEvent(RESEND_API_KEY, email);
        const eventData = await eventRes.json();
        if (eventData.object !== 'event' || eventData.event !== 'sb.signup') {
          return new Response(
            JSON.stringify({ error: eventData.message || eventData.error || 'Could not record the signup event' }),
            { status: 502, headers: CORS }
          );
        }
      }

      return new Response(
        JSON.stringify({ status: 'subscribed', email, series: 'seen' }),
        { status: 200, headers: CORS }
      );
    }

    const membership = await sanctuaryMembership(RESEND_API_KEY, email);
    await addContactToSegment(RESEND_API_KEY, email, SANCTUARY_SEGMENT_ID);

    const firstSignup = !membership.member;
    const retryRecentSignup = membership.member && recentlyJoined(membership.joinedAt);

    // The one-page guide is ONLY for the pages whose box promises it (Manal, 2026-12-23).
    // Every other signup gets the ordinary welcome, exactly as before.
    const GUIDE_PAGES = [
      'how-to-regulate-your-nervous-system-quickly',
      'somatic-resets-quick-ways-to-settle-your-nervous-system',
    ];
    const wantsGuide = GUIDE_PAGES.some((p) => (page || '').includes(p));

    if (firstSignup || retryRecentSignup) {
      const welcomeRes = await sendSanctuaryWelcome(RESEND_API_KEY, email, wantsGuide);
      const welcomeData = await welcomeRes.json();
      if (!welcomeData.id) {
        return new Response(
          JSON.stringify({
            error:
              welcomeData.message ||
              welcomeData.error ||
              'Could not send the welcome email',
          }),
          { status: 502, headers: CORS }
        );
      }

      const eventRes = await sendSignupEvent(RESEND_API_KEY, email);
      const eventData = await eventRes.json();
      if (eventData.object !== 'event' || eventData.event !== 'sb.signup') {
        return new Response(
          JSON.stringify({
            error:
              eventData.message ||
              eventData.error ||
              'Could not record the signup event',
          }),
          { status: 502, headers: CORS }
        );
      }
    } else if (wantsGuide) {
      // Existing member signing up FROM ONE OF THE GUIDE PAGES. They get no welcome (by design), so
      // before this they received nothing for a guide they asked for. Deliver just the guide, once.
      await sendGuideEmail(RESEND_API_KEY, email);
    }

    await rememberAttribution(RESEND_API_KEY, email, page, attribution);
    await addConfirmedSignup(RESEND_API_KEY, email, page);
    return new Response(JSON.stringify({ status: 'subscribed', email, series: 'sanctuary' }), {
      status: 200,
      headers: CORS,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: CORS,
    });
  }
}
