// The site is closed to visitors from Pakistan (a Vercel Firewall rule). Our own people get in by opening
// /api/access?key=<SITE_ACCESS_KEY> once on each phone or laptop: this sets a cookie the firewall rule lets through.
// The key lives only in Vercel (env var and firewall rule), never in this public repo.
const YEAR = 60 * 60 * 24 * 365;

export function GET(request: Request) {
  const expected = process.env.SITE_ACCESS_KEY;
  const key = new URL(request.url).searchParams.get('key');
  if (!expected || key !== expected) return new Response('Not found', { status: 404 });
  return new Response(null, {
    status: 302,
    headers: {
      Location: '/',
      // SameSite=None so the ERP, on another site, can still show pictures hosted here.
      'Set-Cookie': `si_access=${expected}; Max-Age=${YEAR}; Path=/; Secure; HttpOnly; SameSite=None`,
      'Cache-Control': 'no-store',
    },
  });
}
