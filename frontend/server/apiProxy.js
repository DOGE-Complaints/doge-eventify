/**
 * Revival (phase 1): minimal reverse proxy so the frontend and the API share
 * one origin, like the original deployment (site + /api on the same host).
 * Uses only Node core modules; no new dependencies.
 */
const http = require('http');
const https = require('https');
const { URL } = require('url');

module.exports = function apiProxy(target) {
  const base = new URL(target);
  const client = base.protocol === 'https:' ? https : http;

  return (req, res) => {
    const headers = Object.assign({}, req.headers, {
      host: base.host,
      'x-forwarded-host': req.headers.host,
      'x-forwarded-proto': req.protocol,
    });
    const upstream = client.request(
      {
        protocol: base.protocol,
        hostname: base.hostname,
        port: base.port,
        method: req.method,
        path: req.originalUrl,
        headers,
      },
      upstreamRes => {
        res.writeHead(upstreamRes.statusCode, upstreamRes.headers);
        upstreamRes.pipe(res);
      },
    );
    upstream.on('error', err => {
      if (!res.headersSent) {
        res.writeHead(502, { 'content-type': 'application/json' });
      }
      res.end(JSON.stringify({ error: 'api_unavailable', message: err.message }));
    });
    req.pipe(upstream);
  };
};
