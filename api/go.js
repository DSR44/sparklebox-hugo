/**
 * /go/:source/:slug/:path
 *
 * A tagged outbound link. Adds UTM tags so our own records can see which
 * platform and which post sent a visitor, then 302s to the destination.
 *
 * The link is fully self-contained — source, label and DESTINATION all sit in
 * the path, so you can read where it goes before posting it:
 *
 *   /go/pinterest/musebox-1/musebox-dreams/   ->  /musebox-dreams/ + tags
 *   /go/instagram/reel-3/home                 ->  /            + tags
 *
 * The destination is restricted to same-site paths ("/" ...), never "//host",
 * so this cannot be used as an open redirect.
 *
 * Additive only — the /go/ route did not exist before, so nothing already live
 * changes. Click logging is best-effort and can never break the redirect.
 *
 * Rewritten from /go/:source/:slug/:path* by vercel.json.
 */
const { createClient } = require('@supabase/supabase-js');

const SITE = 'https://www.sparklebox.blog';

function clean(v, max) {
  return String(v || '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, max);
}

// Same-site only: reject "//evil.com" and absolute URLs.
function safePath(raw) {
  let p = String(raw || 'home').trim();
  if (p === 'home' || p === '') return '/';
  if (!p.startsWith('/')) p = '/' + p;
  if (p.startsWith('//')) return '/';
  return p.slice(0, 300);
}

module.exports = async function handler(req, res) {
  const source = clean(req.query.source, 32) || 'unknown';
  const slug = clean(req.query.slug, 64);
  const path = safePath(req.query.path);

  const dest = new URL(path, SITE);
  dest.searchParams.set('utm_source', source);
  dest.searchParams.set('utm_medium', 'social');
  if (slug) dest.searchParams.set('utm_content', slug);

  // Best-effort first-party click log. Never blocks or breaks the redirect.
  try {
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
      await sb.from('go_clicks').insert({
        source: source,
        slug: slug || null,
        path: dest.pathname,
        referer: (req.headers.referer || '').slice(0, 300) || null,
        ua: (req.headers['user-agent'] || '').slice(0, 300) || null,
      });
    }
  } catch (e) {
    /* ignore — a failed log must never affect the visitor */
  }

  res.writeHead(302, { Location: dest.toString(), 'Cache-Control': 'no-store' });
  res.end();
};
