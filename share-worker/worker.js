const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    const slug = decodeURIComponent(incoming.pathname.replace(/^\/+|\/+$/g, ''));
    if (!slug || slug === 'favicon.ico' || slug === 'robots.txt') {
      return new Response('Jemputan share preview is running.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    if (!env.API_URL || !env.PUBLIC_BASE_URL) {
      return new Response('Missing API_URL or PUBLIC_BASE_URL in Worker settings.', { status: 500 });
    }
    try {
      const api = new URL(env.API_URL);
      api.searchParams.set('action', 'shareMeta');
      api.searchParams.set('slug', slug);
      const response = await fetch(api.toString(), { headers: { accept: 'application/json' }, redirect: 'follow' });
      if (!response.ok) throw new Error(`Apps Script returned ${response.status}`);
      const payload = await response.json();
      if (!payload.ok || !payload.wedding) {
        return new Response('Jemputan tidak dijumpai atau belum diterbitkan.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      const wedding = payload.wedding;
      const groom = wedding.groomName || 'Pengantin lelaki';
      const bride = wedding.brideName || 'Pengantin perempuan';
      const title = `${groom} & ${bride} | Jemputan Walimatulurus`;
      const description = [wedding.coverTagline, wedding.eventDate, wedding.venueName, wedding.venueAddress].filter(Boolean).join(' · ') || 'Jemputan digital untuk meraikan hari bahagia.';
      const image = wedding.shareImageUrl || env.DEFAULT_OG_IMAGE || '';
      const target = new URL('invite.html', env.PUBLIC_BASE_URL.endsWith('/') ? env.PUBLIC_BASE_URL : env.PUBLIC_BASE_URL + '/');
      target.searchParams.set('w', wedding.slug || slug);
      target.searchParams.set('share', 'v4');
      const canonical = incoming.origin + incoming.pathname + incoming.search;
      const version = incoming.searchParams.get('v') || wedding.shareVersion || '';
      const imageVersioned = image && version ? `${image}${image.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}` : image;
      const safeTarget = esc(target.toString());
      const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jemputan">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
${imageVersioned ? `<meta property="og:image" content="${esc(imageVersioned)}"><meta property="og:image:secure_url" content="${esc(imageVersioned)}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}">` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}">${imageVersioned ? `<meta name="twitter:image" content="${esc(imageVersioned)}">` : ''}
<meta http-equiv="refresh" content="0;url=${safeTarget}"><link rel="canonical" href="${safeTarget}"></head>
<body><p>Membuka jemputan… <a href="${safeTarget}">Teruskan ke jemputan</a></p><script>location.replace(${JSON.stringify(target.toString())});</script></body></html>`;
      return new Response(html, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=60, stale-while-revalidate=300',
          'x-content-type-options': 'nosniff'
        }
      });
    } catch (error) {
      return new Response(`Share preview error: ${esc(error.message || error)}`, { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  }
};
