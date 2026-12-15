import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';
import express from 'express';
import ffmpegStatic from 'ffmpeg-static';
import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type RenderFormat = 'mp4' | 'webm' | 'mov';

type RenderHeader = {
  fps: number;
  width: number;
  height: number;
  format: RenderFormat;
  frameCount: number;
  frameFormat?: 'png' | 'jpeg';
  audioExt?: 'wav' | 'mp3' | 'm4a' | 'ogg';
  audioSize?: number;
};

const DEFAULT_ADMIN_PASSCODE_SHA256 =
  '83bd3c057a324b4856cf5e5e64dff68de0f3e0a5567a4025d29869a7e44e364a';

interface CachedVideoEntry {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  expiresAt: number;
}

const renderedVideoCache = new Map<string, CachedVideoEntry>();

function cacheRenderedVideo(buffer: Buffer, mimeType: string, filename: string): string {
  const now = Date.now();
  for (const [key, val] of renderedVideoCache.entries()) {
    if (val.expiresAt < now) renderedVideoCache.delete(key);
  }
  while (renderedVideoCache.size >= 8) {
    const oldestKey = renderedVideoCache.keys().next().value;
    if (!oldestKey) break;
    renderedVideoCache.delete(oldestKey);
  }
  const token = crypto.randomBytes(12).toString('hex');
  renderedVideoCache.set(token, {
    buffer,
    mimeType,
    filename,
    expiresAt: now + 15 * 60 * 1000,
  });
  return token;
}

type ScriptIdea = {
  title: string;
  overlayText: string;
  recommendedAnimation:
    | 'typewriter'
    | 'kinetic-pop'
    | 'slide-up'
    | 'neon-pulse'
    | 'wave-bounce'
    | 'glitch-cut'
    | 'zoom-blur'
    | 'karaoke-highlight';
  recommendedAudio: 'none' | 'whoosh-pop' | 'type-click' | 'neon-rise' | 'lofi-chord';
  hookNote: string;
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedFfmpegPath: string | null | undefined;

function verifyFfmpegBinary(binPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    execFile(binPath, ['-version'], (err) => {
      resolve(!err);
    });
  });
}

async function resolveFfmpegExecutable(): Promise<string | null> {
  if (cachedFfmpegPath !== undefined) return cachedFfmpegPath;

  const candidates: string[] = [];
  if (process.env.FFMPEG_PATH?.trim()) {
    candidates.push(process.env.FFMPEG_PATH.trim());
  }
  if (typeof ffmpegStatic === 'string' && ffmpegStatic.trim()) {
    const staticPath = ffmpegStatic.trim();
    try {
      if (fsSync.existsSync(staticPath)) {
        fsSync.chmodSync(staticPath, 0o755);
      }
    } catch {
      // ignore chmod errors on read-only mounts
    }
    candidates.push(staticPath);
  }
  candidates.push('ffmpeg');

  for (const candidate of candidates) {
    if (await verifyFfmpegBinary(candidate)) {
      cachedFfmpegPath = candidate;
      return candidate;
    }
  }

  cachedFfmpegPath = null;
  return null;
}

function runFfmpeg(ffmpegBin: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegBin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    proc.on('error', (err) => {
      reject(new Error(`Failed to start FFmpeg: ${err.message}`));
    });
    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}: ${stderr.slice(-700)}`));
      }
    });
  });
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = 3000;
  const ffmpegBinAtStartup = await resolveFfmpegExecutable();
  const ffmpegReady = Boolean(ffmpegBinAtStartup);

  app.use('/api', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    res.setHeader('Access-Control-Expose-Headers', 'X-Download-Url, Content-Disposition');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      ffmpegAvailable: ffmpegReady,
      geminiConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post('/api/admin/verify-passcode', express.json({ limit: '16kb' }), (req, res) => {
    const raw = typeof req.body?.passcode === 'string' ? req.body.passcode.trim().slice(0, 32) : '';
    if (!raw) {
      res.status(400).json({ ok: false, error: 'Passcode is required.' });
      return;
    }

    const expectedHex = process.env.ADMIN_PANEL_PASSCODE
      ? crypto.createHash('sha256').update(process.env.ADMIN_PANEL_PASSCODE.trim()).digest('hex')
      : DEFAULT_ADMIN_PASSCODE_SHA256;

    const enteredBuf = crypto.createHash('sha256').update(raw).digest();
    const expectedBuf = Buffer.from(expectedHex, 'hex');

    if (enteredBuf.length === expectedBuf.length && crypto.timingSafeEqual(enteredBuf, expectedBuf)) {
      res.json({ ok: true });
      return;
    }

    res.status(401).json({ ok: false, error: 'ভুল অ্যাডমিন পাসওয়ার্ড! আবার চেষ্টা করুন।' });
  });

  app.get(['/api/download/:token', '/api/download/:token/:filename'], (req, res) => {
    const token = String(req.params.token || '').replace(/[^a-f0-9]/gi, '');
    const entry = renderedVideoCache.get(token);
    if (!entry || entry.expiresAt < Date.now()) {
      if (entry) renderedVideoCache.delete(token);
      res.status(404).send('Download link expired. Please render or save from gallery.');
      return;
    }
    const safeName = entry.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', entry.mimeType);
    res.setHeader('Content-Length', String(entry.buffer.length));
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.send(entry.buffer);
  });

  app.post(
    '/api/cache-download',
    express.raw({ type: '*/*', limit: '60mb' }),
    (req, res) => {
      const body = req.body as Buffer;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: 'Empty video file.' });
        return;
      }
      const rawName =
        typeof req.query.filename === 'string' && req.query.filename.trim()
          ? req.query.filename.trim()
          : `chromatypestudio-${Date.now()}.mp4`;
      const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const ext = safeName.split('.').pop()?.toLowerCase();
      const mimeType =
        ext === 'webm'
          ? 'video/webm'
          : ext === 'mov'
            ? 'video/quicktime'
            : ext === 'png'
              ? 'image/png'
              : ext === 'jpg' || ext === 'jpeg'
                ? 'image/jpeg'
                : 'video/mp4';

      const token = cacheRenderedVideo(body, mimeType, safeName);
      res.json({
        downloadUrl: `/api/download/${token}/${encodeURIComponent(safeName)}`,
        filename: safeName,
        mimeType,
      });
    },
  );

  app.post('/api/google-search', express.json({ limit: '64kb' }), async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 300) : '';
    const lang = req.body?.language === 'en' ? 'en' : 'bn';
    if (!query) {
      res.status(400).json({ error: 'Search query is required.' });
      return;
    }

    const customKey = process.env.GOOGLE_SEARCH_API_KEY?.trim();
    const customCx = process.env.GOOGLE_SEARCH_CX?.trim();

    if (customKey && customCx) {
      try {
        const searchUrl = new URL('https://www.googleapis.com/customsearch/v1');
        searchUrl.searchParams.set('key', customKey);
        searchUrl.searchParams.set('cx', customCx);
        searchUrl.searchParams.set('q', query);
        searchUrl.searchParams.set('num', '8');
        const cseRes = await fetch(searchUrl.toString());
        if (cseRes.ok) {
          const cseData = (await cseRes.json()) as {
            items?: Array<{ title?: string; link?: string; snippet?: string; displayLink?: string }>;
          };
          const results = (cseData.items || []).map((item) => ({
            title: item.title || item.link || 'Result',
            url: item.link || '',
            domain: item.displayLink || '',
            snippet: item.snippet || '',
          }));
          res.json({
            engine: 'custom-search',
            summary: '',
            results,
          });
          return;
        }
      } catch {
        // Fall through to Gemini Search Grounding
      }
    }

    const ai = getGeminiClient();
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Search the web for: "${query}". Provide a concise, helpful answer (${lang === 'bn' ? 'in clear Bengali' : 'in clear English'}) with key facts and creator takeaways.`,
          config: {
            tools: [{ googleSearch: {} }],
          },
        });

        const chunks =
          (
            response.candidates?.[0]?.groundingMetadata?.groundingChunks as
              | Array<{ web?: { uri?: string; title?: string } }>
              | undefined
          ) || [];

        const seen = new Set<string>();
        const results = chunks
          .filter((c) => c.web?.uri)
          .map((c) => {
            const uri = c.web?.uri || '';
            let domain = '';
            try {
              domain = new URL(uri).hostname.replace(/^www\./, '');
            } catch {
              domain = '';
            }
            return {
              title: c.web?.title || domain || uri,
              url: uri,
              domain,
              snippet: '',
            };
          })
          .filter((item) => {
            if (!item.url || seen.has(item.url)) return false;
            seen.add(item.url);
            return true;
          })
          .slice(0, 10);

        res.json({
          engine: 'google-grounding',
          summary: (response.text || '').trim(),
          results,
        });
        return;
      } catch {
        // Fall through to live public web search fallback (Google News RSS + Wikipedia)
      }
    }

    try {
      const decodeHtml = (str: string) =>
        str
          .replace(/<[^>]+>/g, '')
          .replace(/&amp;/g, '&')
          .replace(/&quot;/g, '"')
          .replace(/&#x27;|&#39;/g, "'")
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

      const results: Array<{ title: string; url: string; domain: string; snippet: string }> = [];

      // 1) Bing live web search (works reliably from cloud egress with direct site links)
      try {
        const bingUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}&mkt=en-US&setlang=en-US&cc=US`;
        const bingRes = await fetch(bingUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            'Accept-Language': lang === 'bn' ? 'bn-BD,bn;q=0.9,en-US;q=0.8' : 'en-US,en;q=0.9',
            Cookie: 'SRCHHPGUSR=SRCHLANG=en; _EDGE_S=mkt=en-us&ui=en-us',
          },
        });

        if (bingRes.ok) {
          const bingHtml = await bingRes.text();
          const algoBlocks = bingHtml.match(/<li class="b_algo"[\s\S]*?<\/li>/gi) || [];
          const seen = new Set<string>();
          for (const block of algoBlocks) {
            if (results.length >= 10) break;
            const anchorMatch = block.match(
              /<h2[^>]*>[\s\S]*?<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i,
            );
            if (!anchorMatch) continue;
            let href = anchorMatch[1].replace(/&amp;/g, '&').trim();
            if (href.includes('bing.com/ck/a')) {
              try {
                const uParam = new URL(href).searchParams.get('u');
                if (uParam && uParam.startsWith('a1')) {
                  href = Buffer.from(uParam.slice(2), 'base64').toString('utf8');
                }
              } catch {
                // ignore
              }
            }
            if (!href.startsWith('http://') && !href.startsWith('https://')) continue;
            if (seen.has(href)) continue;
            seen.add(href);

            const title = decodeHtml(anchorMatch[2]);
            const snippetMatch = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
            const snippet = decodeHtml(snippetMatch?.[1] || '');
            let domain = '';
            try {
              domain = new URL(href).hostname.replace(/^www\./, '');
            } catch {
              domain = '';
            }
            results.push({
              title: title || domain || href,
              url: href,
              domain,
              snippet,
            });
          }
        }
      } catch {
        // Fallback to DuckDuckGo / Wikipedia below
      }

      // 2) Wikipedia fallback if Bing returned nothing
      if (results.length === 0) {
        const wikiRes = await fetch(
          `https://${lang === 'bn' ? 'bn' : 'en'}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=6&format=json`,
          {
            headers: {
              'User-Agent': 'ChromaTypeStudio/1.0 (https://chromatype-studio-2.ai.studio)',
            },
          },
        );
        if (wikiRes.ok) {
          const wikiJson = (await wikiRes.json()) as {
            query?: { search?: Array<{ title?: string; snippet?: string }> };
          };
          const host = `${lang === 'bn' ? 'bn' : 'en'}.wikipedia.org`;
          for (const item of wikiJson.query?.search || []) {
            if (!item.title) continue;
            results.push({
              title: item.title,
              url: `https://${host}/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
              domain: host,
              snippet: decodeHtml(item.snippet || ''),
            });
          }
        }
      }

      res.json({
        engine: 'web-search',
        summary: '',
        results,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Search failed.';
      res.status(502).json({ error: msg });
    }
  });

  function isSafePublicUrl(rawUrl: string): URL | null {
    try {
      const parsed = new URL(rawUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      const host = parsed.hostname.toLowerCase();
      if (
        !host ||
        host === 'localhost' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host === '[::1]' ||
        host.endsWith('.local') ||
        host.endsWith('.internal') ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
        /^fc|^fd|^fe80/i.test(host)
      ) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function resolveUrlSafe(raw: string, base: string): string | null {
    try {
      const clean = raw.replace(/&amp;/g, '&').trim();
      if (!clean || clean.startsWith('javascript:') || clean.startsWith('mailto:')) return null;
      const abs = new URL(clean, base);
      return abs.protocol === 'http:' || abs.protocol === 'https:' ? abs.toString() : null;
    } catch {
      return null;
    }
  }

  function guessMediaName(fileUrl: string, mimeType: string): string {
    try {
      const pathname = new URL(fileUrl).pathname;
      const base = pathname.split('/').pop() || '';
      const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_');
      if (cleaned && cleaned.includes('.')) return cleaned.slice(0, 64);
    } catch {
      // ignore
    }
    const ext = mimeType.includes('png')
      ? '.png'
      : mimeType.includes('webp')
        ? '.webp'
        : mimeType.includes('gif')
          ? '.gif'
          : mimeType.includes('video/')
            ? '.mp4'
            : mimeType.includes('pdf')
              ? '.pdf'
              : '.jpg';
    return `chromatype-web-${Date.now()}${ext}`;
  }

  async function fetchWebpageWithFallback(target: URL): Promise<{
    ok: boolean;
    status: number;
    finalUrl: string;
    contentType: string;
    html?: string;
    directMediaKind?: 'image' | 'video' | 'file';
  }> {
    const targetStr = target.toString();
    const isWiki = /\.wikipedia\.org$/i.test(target.hostname) && target.pathname.startsWith('/wiki/');

    // Wikimedia prefers an explicit descriptive App User-Agent and allows API access without 429 scraping limits
    if (isWiki) {
      try {
        const pageSlug = decodeURIComponent(target.pathname.replace(/^\/wiki\//, ''));
        const apiUrl = `https://${target.hostname}/w/api.php?action=parse&page=${encodeURIComponent(pageSlug)}&prop=text|displaytitle&format=json&mobileformat=1`;
        const wikiRes = await fetch(apiUrl, {
          headers: { 'User-Agent': 'ChromaTypeStudio/1.0 (https://chromatype-studio-2.ai.studio)' },
        });
        if (wikiRes.ok) {
          const wikiData = (await wikiRes.json()) as {
            parse?: { displaytitle?: string; text?: { '*'?: string } };
          };
          const bodyHtml = wikiData.parse?.text?.['*'];
          if (bodyHtml) {
            const titleText = (wikiData.parse?.displaytitle || pageSlug).replace(/<[^>]+>/g, '');
            const wrapped = `<!doctype html><html><head><title>${titleText}</title>
              <style>
                body{margin:0;padding:16px;background:#0B0E14;color:#E6EDF3;font-family:system-ui,sans-serif;line-height:1.6;}
                a{color:#60A5FA;text-decoration:none;} a:hover{text-decoration:underline;}
                img{max-width:100%;height:auto;border-radius:10px;margin:8px 0;}
                table{max-width:100%;overflow-x:auto;display:block;border-collapse:collapse;}
                td,th{border:1px solid rgba(255,255,255,0.12);padding:6px 8px;}
                .mw-editsection,.navbox,.mbox-small{display:none;}
              </style>
            </head><body><h1 style="font-size:20px;margin:0 0 12px;color:#fff;">${titleText}</h1>${bodyHtml}</body></html>`;
            return {
              ok: true,
              status: 200,
              finalUrl: targetStr,
              contentType: 'text/html; charset=utf-8',
              html: wrapped,
            };
          }
        }
      } catch {
        // Fall through to standard fetch
      }
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    const upstream = await fetch(targetStr, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,image/*,video/*,*/*;q=0.8',
        'Accept-Language': 'bn-BD,bn;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    clearTimeout(timeout);

    const finalUrl = upstream.url || targetStr;
    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();

    if (
      contentType.startsWith('image/') ||
      contentType.startsWith('video/') ||
      contentType.includes('application/pdf')
    ) {
      return {
        ok: true,
        status: upstream.status,
        finalUrl,
        contentType,
        directMediaKind: contentType.startsWith('video/')
          ? 'video'
          : contentType.startsWith('image/')
            ? 'image'
            : 'file',
      };
    }

    if (upstream.ok) {
      const html = (await upstream.text()).slice(0, 2_500_000);
      return { ok: true, status: upstream.status, finalUrl, contentType, html };
    }

    // Fallback reader on HTTP 429 / 403 / 412
    if (upstream.status === 429 || upstream.status === 403 || upstream.status === 412) {
      try {
        const jinaRes = await fetch(`https://r.jina.ai/${finalUrl}`, {
          headers: { 'User-Agent': 'ChromaTypeStudio/1.0' },
        });
        if (jinaRes.ok) {
          const md = await jinaRes.text();
          if (
            md.length > 250 &&
            !/Just a moment\.\.\.|requiring CAPTCHA|Access denied/i.test(md.slice(0, 600))
          ) {
            const escaped = md
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
            const rendered = escaped
              .replace(
                /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g,
                '<div style="margin:10px 0;"><img src="$2" alt="$1" style="max-width:100%;border-radius:12px;" /></div>',
              )
              .replace(
                /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
                '<a href="$2" style="color:#60A5FA;">$1</a>',
              )
              .replace(/^###\s+(.+)$/gm, '<h3 style="color:#fff;margin:14px 0 6px;">$1</h3>')
              .replace(/^##\s+(.+)$/gm, '<h2 style="color:#fff;margin:16px 0 8px;">$1</h2>')
              .replace(/^#\s+(.+)$/gm, '<h1 style="color:#fff;margin:0 0 10px;">$1</h1>')
              .replace(/\n\n+/g, '</p><p style="margin:8px 0;">');

            const readerHtml = `<!doctype html><html><head><title>${target.hostname}</title></head>
              <body style="margin:0;padding:18px;background:#0B0E14;color:#E2E8F0;font-family:system-ui,sans-serif;line-height:1.65;">
                <p style="margin:8px 0;">${rendered}</p>
              </body></html>`;
            return {
              ok: true,
              status: 200,
              finalUrl,
              contentType: 'text/html; charset=utf-8',
              html: readerHtml,
            };
          }
        }
      } catch {
        // Return original error status below
      }
    }

    return { ok: false, status: upstream.status, finalUrl, contentType };
  }

  app.get('/api/browse-extract', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const target = isSafePublicUrl(rawUrl);
    if (!target) {
      res.status(400).json({ error: 'Invalid or restricted URL.' });
      return;
    }

    try {
      const fetched = await fetchWebpageWithFallback(target);
      const { finalUrl, contentType } = fetched;

      if (fetched.directMediaKind) {
        res.json({
          finalUrl,
          title: guessMediaName(finalUrl, contentType),
          isDirectMedia: true,
          media: [
            {
              url: finalUrl,
              kind: fetched.directMediaKind,
              label: guessMediaName(finalUrl, contentType),
              filename: guessMediaName(finalUrl, contentType),
            },
          ],
        });
        return;
      }

      if (!fetched.ok || !fetched.html) {
        res.status(200).json({
          error: `Site returned HTTP ${fetched.status}.`,
          finalUrl,
          media: [],
        });
        return;
      }

      const html = fetched.html;
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = (titleMatch?.[1] || new URL(finalUrl).hostname).replace(/\s+/g, ' ').trim();

      const seen = new Set<string>();
      const media: Array<{ url: string; kind: 'image' | 'video' | 'file'; label: string; filename: string }> = [];

      const pushMedia = (rawSrc: string | undefined, kind: 'image' | 'video' | 'file', label?: string) => {
        if (!rawSrc) return;
        const abs = resolveUrlSafe(rawSrc, finalUrl);
        if (!abs || seen.has(abs)) return;
        if (/data:image\/svg|favicon\.ico|1x1\.|pixel\./i.test(abs)) return;
        seen.add(abs);
        const filename = guessMediaName(abs, kind === 'video' ? 'video/mp4' : 'image/jpeg');
        media.push({
          url: abs,
          kind,
          label: (label || filename).slice(0, 48),
          filename,
        });
      };

      const ogImg = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      if (ogImg?.[1]) pushMedia(ogImg[1], 'image', 'Featured Image');

      const ogVid = html.match(/<meta[^>]+property=["']og:video(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i);
      if (ogVid?.[1]) pushMedia(ogVid[1], 'video', 'Featured Video');

      const imgRegex = /<img\b[^>]*>/gi;
      let imgTag: RegExpExecArray | null;
      while ((imgTag = imgRegex.exec(html)) !== null && media.length < 48) {
        const tag = imgTag[0];
        const srcMatch =
          tag.match(/\b(?:data-src|data-original|data-lazy-src|src)=["']([^"']+)["']/i);
        const altMatch = tag.match(/\balt=["']([^"']*)["']/i);
        if (srcMatch?.[1]) {
          pushMedia(srcMatch[1], 'image', altMatch?.[1] || 'Image');
        }
      }

      const videoRegex = /<(?:video|source)\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
      let vidMatch: RegExpExecArray | null;
      while ((vidMatch = videoRegex.exec(html)) !== null && media.length < 60) {
        const u = vidMatch[1];
        const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u) || vidMatch[0].toLowerCase().includes('video');
        pushMedia(u, isVideo ? 'video' : 'image', isVideo ? 'Video' : 'Media');
      }

      const fileLinkRegex = /<a\b[^>]*href=["']([^"']+\.(?:jpg|jpeg|png|webp|gif|mp4|webm|mov|pdf)(?:\?[^"']*)?)["'][^>]*>/gi;
      let fileMatch: RegExpExecArray | null;
      while ((fileMatch = fileLinkRegex.exec(html)) !== null && media.length < 70) {
        const u = fileMatch[1];
        const kind = /\.(mp4|webm|mov)/i.test(u)
          ? 'video'
          : /\.pdf/i.test(u)
            ? 'file'
            : 'image';
        pushMedia(u, kind, guessMediaName(u, kind === 'video' ? 'video/mp4' : 'image/jpeg'));
      }

      res.json({
        finalUrl,
        title,
        isDirectMedia: false,
        media,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load webpage.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/browse-frame', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const target = isSafePublicUrl(rawUrl);
    if (!target) {
      res.status(400).send('<html><body style="background:#07090D;color:#fff;font-family:sans-serif;padding:24px;">Invalid URL</body></html>');
      return;
    }

    try {
      const fetched = await fetchWebpageWithFallback(target);
      const { finalUrl } = fetched;

      if (!fetched.ok) {
        const safeHref = finalUrl.replace(/"/g, '&quot;');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(200).send(`<!doctype html><html><body style="margin:0;background:#07090D;color:#E2E8F0;font-family:system-ui,sans-serif;padding:28px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:80vh;">
          <div style="max-width:340px;background:#11151F;border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:20px;">
            <h3 style="margin:0 0 8px;font-size:16px;color:#fff;">ওয়েবসাইট প্রিভিউ ব্লক করা (HTTP ${fetched.status})</h3>
            <p style="margin:0 0 16px;font-size:12px;color:#94A3B8;line-height:1.5;">এই সাইটটি সরাসরি খুলতে নিচের বাটনে ট্যাপ করুন।</p>
            <a href="${safeHref}" target="_blank" rel="noopener noreferrer" onclick="try{window.parent.postMessage({type:'ct-browse-open-external',url:'${finalUrl.replace(/'/g, "\\'")}'},'*')}catch(e){}" style="display:inline-block;text-decoration:none;background:#FF5733;color:#fff;border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:600;cursor:pointer;">সরাসরি খুলুন</a>
          </div>
        </body></html>`);
        return;
      }

      if (fetched.directMediaKind === 'image') {
        const proxied = `/api/proxy-media?inline=1&url=${encodeURIComponent(finalUrl)}`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(`<!doctype html><html><body style="margin:0;background:#07090D;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${proxied}" style="max-width:100%;max-height:100vh;object-fit:contain;" /></body></html>`);
        return;
      }

      if (fetched.directMediaKind === 'video') {
        const proxied = `/api/proxy-media?inline=1&url=${encodeURIComponent(finalUrl)}`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(`<!doctype html><html><body style="margin:0;background:#07090D;display:flex;align-items:center;justify-content:center;min-height:100vh;"><video src="${proxied}" controls playsinline style="max-width:100%;max-height:100vh;" /></body></html>`);
        return;
      }

      let html = (fetched.html || '').slice(0, 2_500_000);
      html = html
        .replace(/<script\b[\s\S]*?<\/script>/gi, '')
        .replace(/<meta[^>]+http-equiv=["']?(?:Content-Security-Policy|X-Frame-Options)[^>]*>/gi, '')
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/<img\b/gi, '<img referrerpolicy="no-referrer"');

      const visiblePlainText = html
        .replace(/<style\b[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const safeHref = finalUrl.replace(/"/g, '&quot;');
      const spaFallbackBanner =
        visiblePlainText.length < 140
          ? `<div style="background:#0B0E14;color:#E2E8F0;font-family:system-ui,sans-serif;padding:24px;text-align:center;min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;">
              <div style="max-width:340px;background:#11151F;border:1px solid rgba(255,255,255,0.12);border-radius:18px;padding:18px;">
                <h3 style="margin:0 0 8px;font-size:15px;color:#fff;">জাভাস্ক্রিপ্ট নির্ভর সাইট</h3>
                <p style="margin:0 0 14px;font-size:12px;color:#94A3B8;line-height:1.5;">এই পেজটি সম্পূর্ণভাবে দেখতে নিচের বাটনে চাপুন।</p>
                <a href="${safeHref}" target="_blank" rel="noopener noreferrer" onclick="try{window.parent.postMessage({type:'ct-browse-open-external',url:'${finalUrl.replace(/'/g, "\\'")}'},'*')}catch(e){}" style="display:inline-block;text-decoration:none;background:#FF5733;color:#fff;border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:600;cursor:pointer;">সরাসরি খুলুন</a>
              </div>
            </div>`
          : '';

      const bridgeScript = `
<base href="${finalUrl.replace(/"/g, '&quot;')}" />
<style>
  html, body { max-width: 100%; overflow-x: hidden; }
  img { cursor: pointer; max-width: 100%; height: auto; }
</style>
<script>
(function(){
  document.addEventListener('click', function(e) {
    var img = e.target && e.target.closest ? e.target.closest('img') : null;
    var anchor = e.target && e.target.closest ? e.target.closest('a') : null;
    if (anchor && anchor.href) {
      if (anchor.getAttribute('target') === '_blank') {
        window.parent.postMessage({ type: 'ct-browse-open-external', url: anchor.href }, '*');
        return;
      }
      e.preventDefault();
      var href = anchor.href;
      if (/\\.(jpg|jpeg|png|webp|gif|mp4|webm|mov|pdf)(\\?|$)/i.test(href) || anchor.hasAttribute('download')) {
        window.parent.postMessage({ type: 'ct-browse-download', url: href }, '*');
      } else {
        window.parent.postMessage({ type: 'ct-browse-navigate', url: href }, '*');
      }
      return;
    }
    if (img && img.src) {
      e.preventDefault();
      window.parent.postMessage({ type: 'ct-browse-download', url: img.currentSrc || img.src }, '*');
    }
  }, true);
})();
</script>`;

      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${bridgeScript}`);
      } else {
        html = `${bridgeScript}\n${html}`;
      }

      if (spaFallbackBanner) {
        if (/<body[^>]*>/i.test(html)) {
          html = html.replace(/<body[^>]*>/i, (m) => `${m}\n${spaFallbackBanner}`);
        } else {
          html = `${spaFallbackBanner}\n${html}`;
        }
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(html);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to open page';
      res.status(200).send(`<!doctype html><html><body style="background:#07090D;color:#CBD5E1;font-family:system-ui,sans-serif;padding:24px;text-align:center;"><h3>পেজ লোড হয়নি</h3><p style="font-size:13px;opacity:0.8;">${msg.replace(/</g, '&lt;')}</p></body></html>`);
    }
  });

  app.get('/api/proxy-media', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const inline = req.query.inline === '1';
    const target = isSafePublicUrl(rawUrl);
    if (!target) {
      res.status(400).json({ error: 'Invalid media URL.' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      const upstream = await fetch(target.toString(), {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36',
          Referer: `${target.protocol}//${target.hostname}/`,
        },
      });
      clearTimeout(timeout);

      if (!upstream.ok) {
        res.status(upstream.status).json({ error: 'Media download failed.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const rawName =
        typeof req.query.filename === 'string' && req.query.filename.trim()
          ? req.query.filename.trim()
          : guessMediaName(upstream.url || target.toString(), contentType);
      const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');

      const arrBuf = await upstream.arrayBuffer();
      if (arrBuf.byteLength > 40 * 1024 * 1024) {
        res.status(413).json({ error: 'File too large (max 40MB).' });
        return;
      }
      const buf = Buffer.from(arrBuf);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(buf.length));
      res.setHeader(
        'Content-Disposition',
        inline
          ? `inline; filename="${safeName}"`
          : `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
      );
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(buf);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Media proxy failed.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/generate-script', express.json({ limit: '1mb' }), async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to generate AI scripts.',
      });
      return;
    }

    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 240) : '';
    const language = req.body?.language === 'en' ? 'English' : 'Bengali (with natural Banglish/English creator terms if fitting)';
    const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim().slice(0, 40) : 'Viral Reels Hook';

    if (!topic) {
      res.status(400).json({ error: 'Please enter a video topic or prompt.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 3 high-retention CapCut text overlay scripts for a short social video.
Topic: "${topic}"
Language: ${language}
Style/Tone: ${tone}

Rules for each overlayText:
- Keep it punchy and readable over video: 2 short lines separated by "\\n" (max 45 characters total).
- Suggest the best matching animation from: typewriter, kinetic-pop, slide-up, neon-pulse, wave-bounce, glitch-cut, zoom-blur, karaoke-highlight.
- Suggest the best matching sound preset from: whoosh-pop, type-click, neon-rise, lofi-chord, none.`,
        config: {
          systemInstruction:
            'You are a short-form video editor and copywriter specializing in CapCut text overlays for Reels, Shorts, and TikTok.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'Short 2-4 word label for the script.' },
                overlayText: {
                  type: Type.STRING,
                  description: '2-line overlay text separated by newline.',
                },
                recommendedAnimation: {
                  type: Type.STRING,
                  description:
                    'One of: typewriter, kinetic-pop, slide-up, neon-pulse, wave-bounce, glitch-cut, zoom-blur, karaoke-highlight',
                },
                recommendedAudio: {
                  type: Type.STRING,
                  description: 'One of: none, whoosh-pop, type-click, neon-rise, lofi-chord',
                },
                hookNote: {
                  type: Type.STRING,
                  description: 'Brief 1-sentence reason why this hook works.',
                },
              },
              required: [
                'title',
                'overlayText',
                'recommendedAnimation',
                'recommendedAudio',
                'hookNote',
              ],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawText) as ScriptIdea[];
      res.json({ ideas: Array.isArray(parsed) ? parsed.slice(0, 4) : [] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate AI scripts.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/analyze-effect', express.json({ limit: '1mb' }), async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to analyze and auto-fix HTML effects.',
      });
      return;
    }

    const htmlCode = typeof req.body?.htmlCode === 'string' ? req.body.htmlCode.slice(0, 16000) : '';
    const cssCode = typeof req.body?.cssCode === 'string' ? req.body.cssCode.slice(0, 16000) : '';
    const jsCode = typeof req.body?.jsCode === 'string' ? req.body.jsCode.slice(0, 16000) : '';
    const videoGoal =
      typeof req.body?.videoGoal === 'string' ? req.body.videoGoal.trim().slice(0, 200) : '';
    const langLabel = req.body?.language === 'en' ? 'English' : 'Bengali';

    if (!htmlCode.trim() && !cssCode.trim() && !jsCode.trim()) {
      res.status(400).json({ error: 'Provide HTML, CSS, or JavaScript code to analyze.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze, fix, and adapt this HTML/CSS/JS video overlay effect so it renders cleanly at any mobile aspect ratio (9:16, 1:1, 16:9) with a transparent background AND every text element, font, and animation can be dynamically customized by users.
${videoGoal ? `Intended Video Purpose: "${videoGoal}"` : ''}
Response Language for summary, editableElements labels, and impactInsights: ${langLabel}

--- HTML ---
${htmlCode}

--- CSS ---
${cssCode}

--- JS ---
${jsCode}

Requirements for fixedHtml, fixedCss, fixedJs:
1. REMOVE ALL PAGE / CONTAINER BACKGROUNDS: Strip any solid color, gradient, or image background from html, body, .stage, .container, .wrapper, .scene, .wrap, main, section so background is 100% transparent (background: transparent !important). If JS draws on a <canvas> with fillRect as a solid background, use clearRect instead so the canvas remains transparent. Set body margin: 0, width: 100vw, height: 100vh, background: transparent, overflow: hidden.
2. SECTION BREAKDOWN FOR EVERY TEMPLATE: Scan ALL visible text elements (headline, phrases, lines, words, subtitle, badge, tag, CTA, paragraphs, card items, etc.) and make EVERY piece individually editable just like structured template sections:
   - Set id="fx-main-text" and data-fx-label="সেকশন ১ · মূল টেক্সট" (or "Section 1 · Main Text" matching ${langLabel}) on the first/primary text element.
   - Set data-fx-slot="section_2", data-fx-slot="section_3", etc., AND data-fx-label="সেকশন ২ · ..." (or "Section 2 · ..." in ${langLabel}) on every other visible text block, phrase, badge, or subtitle.
   - If the uploaded HTML only has a single multi-word/multi-line headline or paragraph with no secondary text blocks, split natural phrases or lines inside it into clean inline/block spans (#fx-main-text for section 1, and data-fx-slot="section_2", "section_3", etc. for remaining phrases/lines) while keeping the exact visual layout & animation intact so EVERY template has multiple clean editable sections!
   - Bind any photo/image background slot with id="fx-photo-bg", AND tag ALL <img> or photo/avatar/thumbnail/media slots inside the HTML with data-fx-media-slot="media_1", data-fx-media-slot="media_2", etc. and data-fx-media-label="..." (in ${langLabel}) so users can upload photos directly into every photo slot of the code!
3. In CSS, make sure ALL text elements inherit font-family via var(--fx-font-family, 'Hind Siliguri', sans-serif) and do NOT hardcode overriding !important font-family or !important animation locks that would block dynamic font/animation model switching. Use var(--fx-text-color, #ffffff) and var(--fx-font-size, 42px) with clean fallbacks.
4. In JS and CSS, preserve the exact uploaded animation/motion effect so it plays smoothly right away and also stays responsive when any section text/font/slot element is dynamically replaced.
5. In editableElements, list every editable section detected (#fx-main-text first, then section_2, section_3, etc.) with { slotId, label, defaultText }.
6. In impactInsights, explain 3 to 5 specific parameters/elements (e.g., Editable Sections, Font -> Animation change, Background Removal, Color/Glow) and how changing each affects the final video.`,
        config: {
          systemInstruction:
            'You are a senior motion graphics engineer and frontend specialist repairing and parameterizing HTML/CSS/JS video effects for dynamic multi-element, font, and animation customization.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              extractedDefaultText: { type: Type.STRING },
              fixedHtml: { type: Type.STRING },
              fixedCss: { type: Type.STRING },
              fixedJs: { type: Type.STRING },
              editableElements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slotId: { type: Type.STRING },
                    label: { type: Type.STRING },
                    defaultText: { type: Type.STRING },
                  },
                  required: ['slotId', 'label', 'defaultText'],
                },
              },
              impactInsights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    parameter: { type: Type.STRING },
                    whatChangesInVideo: { type: Type.STRING },
                  },
                  required: ['parameter', 'whatChangesInVideo'],
                },
              },
            },
            required: [
              'suggestedTitle',
              'summary',
              'extractedDefaultText',
              'fixedHtml',
              'fixedCss',
              'fixedJs',
              'editableElements',
              'impactInsights',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI effect analysis failed.';
      res.status(502).json({ error: msg });
    }
  });

  app.post(
    '/api/render',
    express.raw({ type: 'application/octet-stream', limit: '150mb' }),
    async (req, res) => {
      const startedAt = Date.now();
      const body = req.body as Buffer;

      if (!Buffer.isBuffer(body) || body.length < 8) {
        res.status(400).json({ error: 'Invalid binary render payload.' });
        return;
      }

      const ffmpegBin = await resolveFfmpegExecutable();
      if (!ffmpegBin) {
        res.status(503).json({ error: 'FFmpeg binary not available on server.' });
        return;
      }

      let tempDir = '';
      try {
        const headerLen = body.readUInt32LE(0);
        if (headerLen <= 0 || headerLen > 8192 || 4 + headerLen > body.length) {
          res.status(400).json({ error: 'Malformed render header.' });
          return;
        }

        const headerJson = body.subarray(4, 4 + headerLen).toString('utf8');
        const header = JSON.parse(headerJson) as RenderHeader;

        const fps = Math.max(15, Math.min(60, Math.round(Number(header.fps) || 30)));
        const frameCount = Math.max(1, Math.min(480, Math.round(Number(header.frameCount) || 0)));
        const format: RenderFormat =
          header.format === 'webm' ? 'webm' : header.format === 'mov' ? 'mov' : 'mp4';

        tempDir = await fs.mkdtemp(
          path.join(os.tmpdir(), `chromatypestudio-${crypto.randomUUID()}-`),
        );

        const frameExt = header.frameFormat === 'jpeg' ? 'jpg' : 'png';
        let offset = 4 + headerLen;
        const frameWrites: Array<Promise<void>> = [];
        for (let i = 0; i < frameCount; i++) {
          if (offset + 4 > body.length) {
            throw new Error(`Truncated frame header at frame ${i}`);
          }
          const frameLen = body.readUInt32LE(offset);
          offset += 4;
          if (frameLen <= 0 || offset + frameLen > body.length) {
            throw new Error(`Invalid frame payload length at frame ${i}`);
          }
          const frameBytes = body.subarray(offset, offset + frameLen);
          offset += frameLen;
          const frameName = `frame_${String(i).padStart(4, '0')}.${frameExt}`;
          frameWrites.push(fs.writeFile(path.join(tempDir, frameName), frameBytes));
        }
        await Promise.all(frameWrites);

        // Optional audio track appended after frames
        let audioPath: string | null = null;
        if (header.audioSize && header.audioSize > 0 && offset + header.audioSize <= body.length) {
          const allowedExt =
            header.audioExt === 'mp3' ||
            header.audioExt === 'm4a' ||
            header.audioExt === 'ogg'
              ? header.audioExt
              : 'wav';
          audioPath = path.join(tempDir, `audio.${allowedExt}`);
          const audioBytes = body.subarray(offset, offset + header.audioSize);
          await fs.writeFile(audioPath, audioBytes);
        }

        const outputExt = format === 'webm' ? 'webm' : format === 'mov' ? 'mov' : 'mp4';
        const outputFile = path.join(tempDir, `output.${outputExt}`);
        const inputPattern = path.join(tempDir, `frame_%04d.${frameExt}`);
        const durationSec = (frameCount / fps).toFixed(3);

        const baseInputs: string[] = ['-y', '-framerate', String(fps), '-i', inputPattern];
        if (audioPath) {
          baseInputs.push('-i', audioPath);
        }

        let codecArgs: string[] = [];
        if (format === 'webm') {
          codecArgs = [
            '-vf',
            'scale=trunc(iw/2)*2:trunc(ih/2)*2',
            '-c:v',
            'libvpx-vp9',
            '-pix_fmt',
            'yuva420p',
            '-crf',
            '28',
            '-b:v',
            '0',
            '-auto-alt-ref',
            '0',
            '-deadline',
            'realtime',
            '-cpu-used',
            '8',
            '-row-mt',
            '1',
          ];
          if (audioPath) {
            codecArgs.push('-c:a', 'libopus', '-b:a', '128k', '-t', durationSec);
          }
        } else if (format === 'mov') {
          codecArgs = [
            '-vf',
            'scale=trunc(iw/2)*2:trunc(ih/2)*2',
            '-c:v',
            'png',
            '-pix_fmt',
            'rgba',
          ];
          if (audioPath) {
            codecArgs.push('-c:a', 'aac', '-b:a', '192k', '-t', durationSec);
          }
        } else {
          codecArgs = [
            '-vf',
            'scale=trunc(iw/2)*2:trunc(ih/2)*2',
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-tune',
            'zerolatency',
            '-profile:v',
            'baseline',
            '-level',
            '4.0',
            '-crf',
            '21',
            '-threads',
            '0',
            '-pix_fmt',
            'yuv420p',
            '-movflags',
            '+faststart',
          ];
          if (audioPath) {
            codecArgs.push('-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '128k', '-t', durationSec);
          }
        }

        await runFfmpeg(ffmpegBin, [...baseInputs, ...codecArgs, outputFile]);
        const videoBuffer = await fs.readFile(outputFile);
        const renderMs = Date.now() - startedAt;

        const mimeType =
          format === 'webm'
            ? 'video/webm'
            : format === 'mov'
              ? 'video/quicktime'
              : 'video/mp4';

        const filename = `chromatypestudio-${Date.now()}.${outputExt}`;
        const downloadToken = cacheRenderedVideo(videoBuffer, mimeType, filename);

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', String(videoBuffer.length));
        res.setHeader('X-Render-Duration-Ms', String(renderMs));
        res.setHeader('X-Download-Filename', filename);
        res.setHeader('X-Download-Url', `/api/download/${downloadToken}/${encodeURIComponent(filename)}`);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(videoBuffer);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Video rendering failed.';
        res.status(500).json({ error: message });
      } finally {
        if (tempDir) {
          await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        }
      }
    },
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = process.env.DISABLE_HMR || 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
        ws: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ChromaType Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
