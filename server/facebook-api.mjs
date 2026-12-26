import { createServer } from 'node:http';

const port = Number(process.env.FACEBOOK_API_PORT ?? 3001);
const pageAccessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN?.trim();
const graphVersion = process.env.FACEBOOK_GRAPH_VERSION ?? 'v27.0';
const allowedOrigin = process.env.FACEBOOK_WEB_ORIGIN ?? 'http://localhost:4200';

const send = (res, status, payload) => {
  res.writeHead(status, {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
};

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

  if (
    req.method !== 'GET' ||
    !['/api/facebook/status', '/api/facebook/comments'].includes(url.pathname)
  ) {
    return send(res, 404, { error: 'Not found' });
  }

  if (url.pathname === '/api/facebook/status') {
    return send(res, 200, { configured: Boolean(pageAccessToken) });
  }
  if (!pageAccessToken) {
    return send(res, 503, { error: 'Facebook Page access token is not configured on the server.' });
  }

  const liveVideoId = url.searchParams.get('liveVideoId')?.trim();
  if (!liveVideoId || !/^\d+$/.test(liveVideoId)) {
    return send(res, 400, { error: 'Enter a numeric Facebook Live video ID.' });
  }

  try {
    const graphUrl = new URL(`https://graph.facebook.com/${graphVersion}/${liveVideoId}/comments`);
    graphUrl.searchParams.set('fields', 'id,message,from{id,name},created_time');
    graphUrl.searchParams.set('order', 'reverse_chronological');
    graphUrl.searchParams.set('filter', 'stream');
    graphUrl.searchParams.set('limit', '50');
    graphUrl.searchParams.set('access_token', pageAccessToken);
    const response = await fetch(graphUrl);
    const result = await response.json();
    if (!response.ok || result.error) {
      return send(res, response.status || 502, {
        error: result.error?.message ?? 'Facebook Graph API request failed.',
      });
    }
    const comments = Array.isArray(result.data)
      ? result.data.map((comment) => ({
          id: String(comment.id ?? ''),
          message: String(comment.message ?? ''),
          author: String(comment.from?.name ?? 'Facebook user'),
          createdAt: String(comment.created_time ?? ''),
        }))
      : [];
    return send(res, 200, { comments });
  } catch {
    return send(res, 502, {
      error: 'Could not reach Facebook. Check the server connection and try again.',
    });
  }
});

server.listen(port, () => {
  console.log(`Facebook Live comments API listening on http://localhost:${port}`);
  if (!pageAccessToken)
    console.log('Set FACEBOOK_PAGE_ACCESS_TOKEN in .env.facebook to enable Facebook comments.');
});
