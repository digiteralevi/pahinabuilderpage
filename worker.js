// Small helper Worker: lets videos stream in Safari / iPhone.
// Cloudflare static files always answer a "Range" request with the whole file (200), and Safari needs 206 to play a video.
// Only the paths in wrangler.jsonc "run_worker_first" reach this code; every other file is served directly (free, no Worker run).
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    const range = request.headers.get('Range');
    const m = range && res.status === 200 ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
    if (!m || (!m[1] && !m[2])) {
      const h = new Headers(res.headers);
      if (res.status === 200) h.set('Accept-Ranges', 'bytes');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    const buf = await res.arrayBuffer(), size = buf.byteLength;
    let start, end;
    if (!m[1]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
    else { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    const h = new Headers(res.headers);
    h.delete('Content-Encoding');
    h.set('Accept-Ranges', 'bytes');
    h.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    h.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers: h });
  },
};
