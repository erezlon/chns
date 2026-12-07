/**
 * Cloudflare Worker for the chansTV web app.
 *
 * Serves the built web app (party-server/web → party-server/public) as static
 * assets and answers the API routes it needs for browsing:
 *
 *   /tmdb/*  → proxied to TMDB with the TMDB_API_KEY secret (v3 key or v4
 *              read access token), same path allowlist as party-server.
 *   /health  → app version
 *   /rooms, /app → empty answers (watch parties need the Node party server)
 *
 * Everything else falls through to the static assets (SPA fallback).
 * Set the key with:  npx wrangler secret put TMDB_API_KEY
 */

const TMDB_BASE = 'https://api.themoviedb.org/3';

const isAllowedTmdbPath = (p) =>
  p === '/trending/movie/week' ||
  p === '/trending/tv/week' ||
  p === '/discover/movie' ||
  p === '/search/multi' ||
  p === '/genre/movie/list' ||
  /^\/movie\/\d+$/.test(p) ||
  /^\/movie\/\d+\/(videos|credits|similar|images|external_ids|release_dates)$/.test(p) ||
  /^\/tv\/\d+$/.test(p) ||
  /^\/tv\/\d+\/(videos|credits|similar|images|external_ids|content_ratings)$/.test(p) ||
  /^\/tv\/\d+\/season\/\d+$/.test(p);

/** Accept the key however it was pasted: quotes, spaces, "Bearer " prefix. */
const readKey = (env) =>
  String(env.TMDB_API_KEY || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^Bearer\s+/i, '')
    .replace(/^["'\s]+|["'\s]+$/g, '');

const json = (status, body, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...extra },
  });

const serveTmdb = async (request, url, env, ctx) => {
  if (request.method !== 'GET') return json(405, { status_message: 'Method not allowed' });
  const key = readKey(env);
  if (!key) {
    return json(503, {
      status_message:
        'TMDB_API_KEY is not configured. Add it as a secret on this Worker in the Cloudflare dashboard.',
    });
  }

  const tmdbPath = url.pathname.replace(/^\/tmdb/, '') || '/';
  if (!isAllowedTmdbPath(tmdbPath)) return json(404, { status_message: 'Not found' });

  const upstream = new URL(`${TMDB_BASE}${tmdbPath}`);
  for (const [k, v] of url.searchParams) if (k !== 'api_key') upstream.searchParams.set(k, v);

  // Cache by the public URL (without the key) at the edge for a minute.
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const headers = { Accept: 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  else upstream.searchParams.set('api_key', key);

  let res;
  try {
    res = await fetch(upstream, { headers });
  } catch {
    return json(502, { status_message: 'TMDB request failed' });
  }
  const out = new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=60',
    },
  });
  if (res.ok) ctx.waitUntil(cache.put(cacheKey, out.clone()));
  return out;
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p.startsWith('/tmdb/')) return serveTmdb(request, url, env, ctx);
    if (p === '/health') {
      const key = readKey(env);
      return json(200, {
        ok: true,
        version: env.APP_VERSION || '0.0.0',
        // Never reveals the key: only whether one is set and which kind.
        tmdb: !key ? 'missing' : key.startsWith('eyJ') ? 'read-access-token' : 'api-key',
      });
    }
    if (p === '/rooms') return json(200, { rooms: [] });
    if (p === '/app' || p === '/app/') return json(404, { error: 'No app release configured' });
    if (p === '/ws') return json(501, { error: 'Watch parties need the party server' });

    return env.ASSETS.fetch(request);
  },
};
