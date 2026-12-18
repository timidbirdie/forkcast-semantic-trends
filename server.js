import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { accessOk, loadAccessToken } from './src/access.js';
import { rerunFromCulturalReading, runGraph } from './src/engine.js';
import { describeYoutube, sanitizeFrames, shufflePair, youtubeId } from './src/media.js';
import { createGrokClient } from './src/xai.js';

const root = join(import.meta.dirname, 'docs');
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8787);
const access = loadAccessToken();
const hits = new Map();

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.md': 'text/markdown; charset=utf-8',
};

function send(res, status, body) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(json);
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'local';
}

function limited(ip) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
  if (recent.length >= 20) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('too_large'), { code: 'too_large' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function authorized(req) {
  const header = req.headers['x-forkcast-access'];
  return accessOk(Array.isArray(header) ? header[0] : header, access.token);
}

async function pairFromBody(body) {
  const links = Array.isArray(body.links) ? body.links : [];
  const uploads = Array.isArray(body.uploads) ? body.uploads : [];
  const items = [];
  for (let i = 0; i < 2; i += 1) {
    const frames = sanitizeFrames(uploads[i]?.frames);
    if (frames.length) {
      items.push({
        videoId: null,
        title: String(uploads[i]?.title || `Uploaded video ${i + 1}`).slice(0, 180),
        channel: null,
        materialNote: 'Frames sampled in the browser from the uploaded file. Audio was not sent. View counts were not sent.',
        frames,
      });
      continue;
    }
    const id = youtubeId(String(links[i] || ''));
    if (!id) {
      const error = new Error('bad_link');
      error.code = 'bad_link';
      error.slot = i + 1;
      throw error;
    }
    items.push(await describeYoutube(id));
  }
  const ordered = shufflePair(items);
  return {
    cards: ordered.map((item, index) => ({
      slot: index === 0 ? 'video1' : 'video2',
      title: item.title,
      channel: item.channel,
      materialNote: item.materialNote,
    })),
    frames: ordered.map((item) => item.frames),
    ids: { video1: ordered[0].videoId, video2: ordered[1].videoId },
  };
}

function publicError(error) {
  const code = error?.code || 'analysis_failed';
  if (code === 'not_connected') return { status: 503, body: { connected: false, error: 'live_analysis_not_connected' } };
  if (code === 'bad_link' || code === 'missing_video') return { status: 400, body: { error: code, slot: error.slot || null } };
  if (code === 'too_large') return { status: 413, body: { error: 'too_large' } };
  if (code === 'search_blocked') return { status: 502, body: { error: 'search_blocked' } };
  return { status: 502, body: { error: 'analysis_failed' } };
}

async function analyze(req, res, rerun) {
  if (!authorized(req)) return send(res, 401, { error: 'access_required' });
  if (limited(clientIp(req))) return send(res, 429, { error: 'rate_limited' });
  if (!process.env.XAI_API_KEY) return send(res, 503, { connected: false, error: 'live_analysis_not_connected' });
  let body;
  try {
    body = JSON.parse((await readBody(req, 6_000_000)).toString('utf8') || '{}');
  } catch (error) {
    return send(res, error.code === 'too_large' ? 413 : 400, { error: error.code || 'bad_json' });
  }
  const client = createGrokClient();
  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  const write = (event) => res.write(`${JSON.stringify(event)}\n`);
  try {
    const prepared = rerun ? null : await pairFromBody(body);
    write({
      type: 'ready',
      connected: true,
      videos: rerun
        ? body.cards
        : prepared.cards.map((card, index) => ({ ...card, videoId: prepared.ids[card.slot] || null, frameCount: prepared.frames[index].length })),
    });
    const result = rerun
      ? await rerunFromCulturalReading({
        client,
        cards: body.cards,
        frames: [[], []],
        ids: body.ids || {},
        locale: body.locale,
        mode: body.mode,
        m1: body.m1,
        m2: body.m2,
        kept: body.kept || {},
        onStep: (entry) => write({ type: 'step', entry }),
      })
      : await runGraph({
        client,
        ...prepared,
        locale: body.locale,
        mode: body.mode,
        comments: body.comments,
        onStep: (entry) => write({ type: 'step', entry }),
      });
    write({ type: 'done', result });
    res.end();
  } catch (error) {
    const mapped = publicError(error);
    write({ type: 'error', ...mapped.body });
    res.end();
  }
}

async function staticFile(req, res, pathname) {
  const clean = pathname === '/' ? '/index.html' : pathname;
  const target = normalize(join(root, clean));
  if (!target.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  try {
    const data = await readFile(target);
    res.writeHead(200, {
      'Content-Type': types[extname(target)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { service: 'forkcast', analysis: 'restricted' });
  }
  if (req.method === 'POST' && url.pathname === '/api/analyze') return analyze(req, res, false);
  if (req.method === 'POST' && url.pathname === '/api/intervene') return analyze(req, res, true);
  if (req.method === 'GET') return staticFile(req, res, decodeURIComponent(url.pathname));
  send(res, 405, { error: 'method' });
});

server.listen(port, host, () => {
  console.log(`Forkcast site: http://${host}:${port}/`);
  console.log(`Live analysis is restricted. Grok key: ${process.env.XAI_API_KEY ? 'configured' : 'not configured'}.`);
  if (access.source === 'file') {
    console.log(`Access token file: ${access.path}. The token is not printed.`);
  } else {
    console.log('Access token: read from FORKCAST_ACCESS_TOKEN. The token is not printed.');
  }
});
