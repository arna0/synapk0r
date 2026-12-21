// SynapKor backend: REST API for AI feedback + static hosting of the web client (../frontend).

import express from 'express';
import { canDeleteReview } from './review-auth.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSurveyStore } from './surveys.js';
import { validateReport, validateSurvey } from './validate.js';
import { aiConfigured, generateFeedback } from './feedback.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(here, '../../frontend');
const PORT = Number(process.env.PORT) || 8787;
const SURVEY_FILE = process.env.SURVEY_FILE || path.resolve(here, '../data/survey.jsonl');
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://arna0.github.io,http://localhost:8787,http://127.0.0.1:8787').split(',').map(s => s.trim());

// Simple per-IP limit so a public demo can't burn the API budget
const RATE_LIMIT_PER_MIN = Number(process.env.RATE_LIMIT_PER_MIN) || 20;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT_PER_MIN;
}
// Forget idle clients so the limiter's memory does not grow without bound
setInterval(() => {
  const now = Date.now();
  for (const [ip, times] of hits) if (!times.some(t => now - t < 60_000)) hits.delete(ip);
}, 60_000).unref();

export function createApp({ surveyFile = SURVEY_FILE } = {}) {
  const surveys = createSurveyStore(surveyFile);
  const app = express();
  app.disable('x-powered-by');
  // Behind a reverse proxy (Render, Nginx) set TRUST_PROXY=1 so rate limiting sees the real client IP
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
  // Basic hardening headers for the API and the static client
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  // CORS for the Flutter web build / GitHub Pages client
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const allowed = !origin || origin === 'null' || origin === 'https://appassets.androidplatform.net' || origin === req.protocol + '://' + req.get('host') || ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin);
    if (!allowed) return res.status(403).json({ error: 'Origin not allowed' });
    if (ALLOWED_ORIGINS.includes('*')) res.setHeader('Access-Control-Allow-Origin', '*');
    else if (origin && allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, ai: aiConfigured() });
  });

  app.post('/api/report', async (req, res, next) => {
    if (rateLimited(req.ip)) return res.status(429).json({ error: 'Too many requests, try again in a minute' });
    const result = validateReport(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });
    try {
      res.json(await generateFeedback(result.report));
    } catch (err) {
      next(err);
    }
  });

  // Validation survey: answers are appended to data/survey.jsonl (one JSON per line)
  app.post('/api/survey', async (req, res) => {
    if (rateLimited(req.ip)) return res.status(429).json({ error: 'Too many requests, try again in a minute' });
    const result = validateSurvey(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });
    const saved = await surveys.add(result.survey);
    res.status(saved.duplicate ? 200 : 201).json({ ok: true, ...saved });
  });

  app.delete('/api/reviews/:id', async (req, res) => {
    if (!/^[a-zA-Z0-9_-]{16,80}$/.test(req.params.id)) return res.status(400).json({error:'Invalid review id'});
    if (rateLimited(req.ip)) return res.status(429).json({error:'Too many requests, try again in a minute'});
    const removed=await surveys.remove(req.params.id,row=>canDeleteReview(row,req.body?.delete_token,req.get('authorization'),process.env.REVIEW_ADMIN_TOKEN));
    if (!removed.authorized) return res.status(401).json({error:'Unauthorized'});
    res.setHeader('Cache-Control','no-store'); res.json({ok:true,deleted:removed.deleted});
  });

  // Public aggregates include only responses explicitly consented for publication.
  app.get('/api/survey/summary', async (req, res) => {
    const rows = (await surveys.all()).filter(row => row.publish === true);
    const n = rows.length;
    const count = (k, v) => rows.filter(r => (Array.isArray(v) ? v.includes(r.answers[k]) : r.answers[k] === v)).length;
    const byModule = {};
    rows.forEach(r => { byModule[r.module] = (byModule[r.module] || 0) + 1; });
    res.json({
      n,
      by_module: byModule,
      h1_before_le3: count('before', ['1', '2', '3']),
      h2_no_help: count('no_help', 'Да'),
      h3_learned: count('learned', 'Да'),
      want_more: count('more', 'Да')
    });
  });

  // Old questionnaires were private. Only submissions made under the public disclosure appear.
  app.get('/api/reviews', async (req, res) => {
    const module = req.query.module || '';
    if (module && !['safety', 'barista', 'it', 'doctor'].includes(module)) {
      return res.status(400).json({ error: 'Invalid module' });
    }
    const pageValue = req.query.page || '1';
    if (typeof pageValue !== 'string' || !/^[1-9]\d{0,6}$/.test(pageValue)) {
      return res.status(400).json({ error: 'Invalid page' });
    }
    const page = Number(pageValue);
    const rows = (await surveys.all()).filter(row => row.publish === true && (!module || row.module === module)).reverse();
    const reviews = rows.slice((page - 1) * 20, page * 20).map(row => ({
      id: row.id, at: row.at, module: row.module, answers: row.answers, comment: row.comment
    }));
    res.setHeader('Cache-Control', 'no-store');
    res.json({ reviews, total: rows.length, page, pageSize: 20, hasMore: page * 20 < rows.length });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  // Pages serves this sibling of frontend/ directly; expose only the same public asset locally.
  app.get('/docs/demo.mp4', (req, res) => res.sendFile(path.resolve(FRONTEND_DIR, '../docs/demo.mp4')));

  // Web client
  app.use(express.static(FRONTEND_DIR));

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Payload too large' });
    console.error('[server] Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createApp().listen(PORT, process.env.HOST || undefined, () => {
    console.log(`SynapKor backend: http://localhost:${PORT}`);
    console.log(`AI feedback: ${aiConfigured() ? 'Claude API enabled' : 'no ANTHROPIC_API_KEY, rule-based fallback'}`);
  });
  server.on('error', error => {
    console.error('[server] Cannot listen:', error.message);
    process.exitCode = 1;
  });
}
