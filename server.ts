import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { INITIAL_STORE_DATA } from './src/data/cafeSeed.ts';
import type {
  AdminUserProfile,
  CafeOrder,
  CrmStoreData,
  MediaAsset,
  MenuItem,
  Reservation,
  SiteConfig,
} from './src/types/cafe.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'kahani-store.json');
const ADMIN_PATH = path.resolve(DATA_DIR, 'kahani-admin.json');

// Session signing key from env or ephemeral CSPRNG fallback
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const COOKIE_NAME = 'kahani_admin_session';

interface StoredAdminRecord {
  name: string;
  email: string;
  role: string;
  passwordHash: string;
  passwordSalt: string;
  recoveryHash: string;
  recoverySalt: string;
  lastLoginAt?: string;
  createdAt: string;
}

interface SessionPayload {
  sub: string;
  name: string;
  role: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminUser?: SessionPayload;
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function mergeSiteConfig(partial: Partial<SiteConfig> | undefined): SiteConfig {
  const base = INITIAL_STORE_DATA.siteConfig;
  if (!partial) return structuredClone(base);
  return {
    ...base,
    ...partial,
    team: Array.isArray(partial.team) && partial.team.length > 0 ? partial.team : base.team,
    automation: { ...base.automation, ...(partial.automation || {}) },
    header: {
      ...base.header,
      ...(partial.header || {}),
      navLinks:
        Array.isArray(partial.header?.navLinks) && partial.header.navLinks.length > 0
          ? partial.header.navLinks
          : base.header.navLinks,
    },
    hero: {
      ...base.hero,
      ...(partial.hero || {}),
      slides:
        Array.isArray(partial.hero?.slides) && partial.hero.slides.length > 0
          ? partial.hero.slides
          : base.hero.slides,
    },
    about: {
      ...base.about,
      ...(partial.about || {}),
      dailyRhythm:
        Array.isArray(partial.about?.dailyRhythm) && partial.about.dailyRhythm.length > 0
          ? partial.about.dailyRhythm
          : base.about.dailyRhythm,
    },
    whyChooseUs: {
      ...base.whyChooseUs,
      ...(partial.whyChooseUs || {}),
      pillars:
        Array.isArray(partial.whyChooseUs?.pillars) && partial.whyChooseUs.pillars.length > 0
          ? partial.whyChooseUs.pillars
          : base.whyChooseUs.pillars,
    },
    videos: {
      ...base.videos,
      ...(partial.videos || {}),
      chapters:
        Array.isArray(partial.videos?.chapters) && partial.videos.chapters.length > 0
          ? partial.videos.chapters
          : base.videos.chapters,
    },
    reviews: {
      ...base.reviews,
      ...(partial.reviews || {}),
      items:
        Array.isArray(partial.reviews?.items) && partial.reviews.items.length > 0
          ? partial.reviews.items
          : base.reviews.items,
    },
    gallery: {
      ...base.gallery,
      ...(partial.gallery || {}),
      items:
        Array.isArray(partial.gallery?.items) && partial.gallery.items.length > 0
          ? partial.gallery.items
          : base.gallery.items,
    },
    pages: {
      home: { ...base.pages.home, ...(partial.pages?.home || {}) },
      about: { ...base.pages.about, ...(partial.pages?.about || {}) },
      menu: { ...base.pages.menu, ...(partial.pages?.menu || {}) },
      gallery: { ...base.pages.gallery, ...(partial.pages?.gallery || {}) },
      contact: { ...base.pages.contact, ...(partial.pages?.contact || {}) },
      privacy: { ...base.pages.privacy, ...(partial.pages?.privacy || {}) },
      terms: { ...base.pages.terms, ...(partial.pages?.terms || {}) },
      refund: { ...base.pages.refund, ...(partial.pages?.refund || {}) },
    },
    footer: {
      ...base.footer,
      ...(partial.footer || {}),
      quickLinks:
        Array.isArray(partial.footer?.quickLinks) && partial.footer.quickLinks.length > 0
          ? partial.footer.quickLinks
          : base.footer.quickLinks,
    },
    seo: { ...base.seo, ...(partial.seo || {}) },
    settings: { ...base.settings, ...(partial.settings || {}) },
  };
}

function ensureStore(): CrmStoreData {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(INITIAL_STORE_DATA, null, 2), 'utf-8');
    return structuredClone(INITIAL_STORE_DATA);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CrmStoreData>;
    return {
      menu: Array.isArray(parsed.menu) && parsed.menu.length > 0 ? parsed.menu : INITIAL_STORE_DATA.menu,
      reservations: Array.isArray(parsed.reservations)
        ? parsed.reservations
        : INITIAL_STORE_DATA.reservations,
      orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_STORE_DATA.orders,
      media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : INITIAL_STORE_DATA.media,
      siteConfig: mergeSiteConfig(parsed.siteConfig),
    };
  } catch {
    return structuredClone(INITIAL_STORE_DATA);
  }
}

function saveStore(data: CrmStoreData): void {
  ensureDirectories();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function hashSecret(secret: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifySecret(secret: string, expectedHashHex: string, saltHex: string): boolean {
  try {
    const derived = crypto.scryptSync(secret, saltHex, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  const maxLen = Math.max(bufA.length, bufB.length, 1);
  const padA = Buffer.alloc(maxLen);
  const padB = Buffer.alloc(maxLen);
  bufA.copy(padA);
  bufB.copy(padB);
  return bufA.length === bufB.length && crypto.timingSafeEqual(padA, padB);
}

function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

function readStoredAdmin(): StoredAdminRecord | null {
  ensureDirectories();
  if (!fs.existsSync(ADMIN_PATH)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_PATH, 'utf-8');
    return JSON.parse(raw) as StoredAdminRecord;
  } catch {
    return null;
  }
}

function saveStoredAdmin(record: StoredAdminRecord): void {
  ensureDirectories();
  fs.writeFileSync(ADMIN_PATH, JSON.stringify(record, null, 2), 'utf-8');
}

function signSessionToken(payload: SessionPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  if (!timingSafeStringMatch(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex > 0) {
      const k = part.slice(0, eqIndex).trim();
      const v = part.slice(eqIndex + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

function setSessionCookie(req: Request, res: Response, token: string, maxAgeMs: number): void {
  const maxAgeSec = Math.floor(maxAgeMs / 1000);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isOriginTrustedForCookieMutation(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'KahaniAdmin') return true;
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function resolveAdminFromRequest(req: Request): { session: SessionPayload | null; authSource: 'bearer' | 'cookie' | null } {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const session = verifySessionToken(token);
    if (session) return { session, authSource: 'bearer' };
  }
  const cookies = parseCookies(req);
  if (cookies[COOKIE_NAME]) {
    const session = verifySessionToken(cookies[COOKIE_NAME]);
    if (session) return { session, authSource: 'cookie' };
  }
  return { session: null, authSource: null };
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const { session, authSource } = resolveAdminFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required. Please sign in to Kahani Cafe Admin.' });
    return;
  }

  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
  if (isMutating && authSource === 'cookie' && !isOriginTrustedForCookieMutation(req)) {
    res.status(403).json({ error: 'Blocked request origin for cookie-authenticated mutation.' });
    return;
  }

  req.adminUser = session;
  next();
}

function validateSafeUrl(raw: unknown, fallback = '/'): string {
  const val = String(raw ?? '').trim();
  if (!val) return fallback;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  if (val.startsWith('#')) return val;
  try {
    const parsed = new URL(val);
    if (['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return val;
    }
  } catch {
    if (/^[a-zA-Z0-9/_-]+$/.test(val)) return val.startsWith('/') ? val : `/${val}`;
  }
  return fallback;
}

function detectImageExtension(buffer: Buffer, mimeType: string): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff && mimeType === 'image/jpeg') {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    mimeType === 'image/png'
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // GIF: GIF87a / GIF89a
  const header6 = buffer.subarray(0, 6).toString('ascii');
  if ((header6 === 'GIF87a' || header6 === 'GIF89a') && mimeType === 'image/gif') {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP' && mimeType === 'image/webp') {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function dispatchWebhook(
  url: string | undefined,
  payload: Record<string, unknown>
): Promise<'not_configured' | 'dispatched' | 'failed'> {
  if (!url || !url.trim().startsWith('http')) {
    return 'not_configured';
  }
  try {
    const res = await fetch(url.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok ? 'dispatched' : 'failed';
  } catch {
    return 'failed';
  }
}

function getIntegrationStatus() {
  return {
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    whatsappWebhookConfigured: Boolean(process.env.WHATSAPP_WEBHOOK_URL && process.env.WHATSAPP_WEBHOOK_URL.trim()),
    emailWebhookConfigured: Boolean(process.env.EMAIL_WEBHOOK_URL && process.env.EMAIL_WEBHOOK_URL.trim()),
  };
}

async function startServer() {
  ensureDirectories();
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  // Serve safe uploaded media from /data/uploads with nosniff
  app.use('/uploads', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    next();
  }, express.static(UPLOADS_DIR));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public bootstrap: returns CMS site content without exposing customer reservation/order PII
  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    const store = ensureStore();
    res.json({
      menu: store.menu,
      media: store.media,
      siteConfig: store.siteConfig,
      integrationStatus: getIntegrationStatus(),
    });
  });

  // --- Admin Auth Routes ---
  app.get('/api/admin/auth-status', (req: Request, res: Response) => {
    const envConfigured = isEnvAdminConfigured();
    const storedAdmin = readStoredAdmin();
    const needsSetup = !envConfigured && !storedAdmin;
    const { session } = resolveAdminFromRequest(req);

    const profile: AdminUserProfile | null = session
      ? {
          name: session.name,
          email: session.sub,
          role: session.role,
          lastLoginAt: storedAdmin?.lastLoginAt,
        }
      : null;

    res.json({
      needsSetup,
      envConfigured,
      authenticated: Boolean(session),
      profile,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (isEnvAdminConfigured()) {
      res.status(403).json({
        error: 'Administrator credentials are configured in environment secrets. Use Sign In instead.',
      });
      return;
    }
    if (readStoredAdmin()) {
      res.status(409).json({
        error: 'Administrator account has already been claimed. Please sign in or reset your password.',
      });
      return;
    }

    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    const cleanName = String(name ?? '').trim() || 'Cafe Administrator';
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanPassword = String(password ?? '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid administrator email address.' });
      return;
    }
    if (cleanPassword.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const recoveryRaw = `KC-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const pwdHashed = hashSecret(cleanPassword);
    const recHashed = hashSecret(recoveryRaw);
    const now = new Date().toISOString();

    const record: StoredAdminRecord = {
      name: cleanName,
      email: cleanEmail,
      role: 'Administrator',
      passwordHash: pwdHashed.hash,
      passwordSalt: pwdHashed.salt,
      recoveryHash: recHashed.hash,
      recoverySalt: recHashed.salt,
      lastLoginAt: now,
      createdAt: now,
    };

    saveStoredAdmin(record);

    const maxAgeMs = 24 * 60 * 60 * 1000;
    const token = signSessionToken({
      sub: record.email,
      name: record.name,
      role: record.role,
      exp: Date.now() + maxAgeMs,
    });
    setSessionCookie(req, res, token, maxAgeMs);

    res.status(201).json({
      token,
      recoveryKey: recoveryRaw,
      profile: {
        name: record.name,
        email: record.email,
        role: record.role,
        lastLoginAt: now,
      },
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const nowMs = Date.now();
    const tracker = loginAttempts.get(clientIp);
    if (tracker && tracker.resetAt > nowMs && tracker.count >= 12) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes and try again.' });
      return;
    }

    const { email, password, rememberMe } = req.body as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanPassword = String(password ?? '');

    if (!cleanEmail || !cleanPassword) {
      res.status(400).json({ error: 'Email address and password are required.' });
      return;
    }

    const recordFailure = () => {
      const current = loginAttempts.get(clientIp);
      if (!current || current.resetAt <= nowMs) {
        loginAttempts.set(clientIp, { count: 1, resetAt: nowMs + 15 * 60 * 1000 });
      } else {
        loginAttempts.set(clientIp, { count: current.count + 1, resetAt: current.resetAt });
      }
    };

    let validProfile: AdminUserProfile | null = null;

    if (isEnvAdminConfigured()) {
      const expectedEmail = (process.env.ADMIN_EMAIL || 'admin@kahanicafe.example').trim().toLowerCase();
      const expectedPass = process.env.ADMIN_PASSWORD!.trim();
      if (timingSafeStringMatch(cleanEmail, expectedEmail) && timingSafeStringMatch(cleanPassword, expectedPass)) {
        validProfile = {
          name: 'Kahani Cafe Administrator',
          email: expectedEmail,
          role: 'Administrator',
          lastLoginAt: new Date().toISOString(),
        };
      }
    } else {
      const storedAdmin = readStoredAdmin();
      if (!storedAdmin) {
        res.status(400).json({ error: 'No admin account has been initialized yet. Complete first-run setup.' });
        return;
      }
      if (
        timingSafeStringMatch(cleanEmail, storedAdmin.email.toLowerCase()) &&
        verifySecret(cleanPassword, storedAdmin.passwordHash, storedAdmin.passwordSalt)
      ) {
        const loginTime = new Date().toISOString();
        saveStoredAdmin({ ...storedAdmin, lastLoginAt: loginTime });
        validProfile = {
          name: storedAdmin.name,
          email: storedAdmin.email,
          role: storedAdmin.role,
          lastLoginAt: loginTime,
        };
      }
    }

    if (!validProfile) {
      recordFailure();
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const maxAgeMs = rememberMe ? 14 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const token = signSessionToken({
      sub: validProfile.email,
      name: validProfile.name,
      role: validProfile.role,
      exp: Date.now() + maxAgeMs,
    });

    if (rememberMe) {
      setSessionCookie(req, res, token, maxAgeMs);
    } else {
      clearSessionCookie(req, res);
    }

    res.json({ token, profile: validProfile });
  });

  app.post('/api/admin/forgot-password', async (req: Request, res: Response) => {
    if (isEnvAdminConfigured()) {
      res.status(400).json({
        error: 'Password is managed via environment secrets (ADMIN_PASSWORD). Update it in your Secrets settings.',
      });
      return;
    }
    const storedAdmin = readStoredAdmin();
    if (!storedAdmin) {
      res.status(404).json({ error: 'No administrator account exists yet.' });
      return;
    }

    const { email, recoveryKey, newPassword } = req.body as {
      email?: string;
      recoveryKey?: string;
      newPassword?: string;
    };
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanKey = String(recoveryKey ?? '').trim().toUpperCase();
    const cleanPass = String(newPassword ?? '');

    if (!cleanEmail || !cleanKey || cleanPass.length < 8) {
      res.status(400).json({ error: 'Valid email, Recovery Key, and a new password (8+ chars) are required.' });
      return;
    }

    if (
      !timingSafeStringMatch(cleanEmail, storedAdmin.email.toLowerCase()) ||
      !verifySecret(cleanKey, storedAdmin.recoveryHash, storedAdmin.recoverySalt)
    ) {
      res.status(401).json({ error: 'Email or Recovery Key did not match.' });
      return;
    }

    const nextPwd = hashSecret(cleanPass);
    const nextRecoveryRaw = `KC-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const nextRec = hashSecret(nextRecoveryRaw);

    saveStoredAdmin({
      ...storedAdmin,
      passwordHash: nextPwd.hash,
      passwordSalt: nextPwd.salt,
      recoveryHash: nextRec.hash,
      recoverySalt: nextRec.salt,
    });

    await dispatchWebhook(process.env.EMAIL_WEBHOOK_URL, {
      event: 'admin.password_reset',
      email: storedAdmin.email,
      timestamp: new Date().toISOString(),
    });

    res.json({
      message: 'Password updated successfully. Save your new Recovery Key safely.',
      recoveryKey: nextRecoveryRaw,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // --- Protected Admin Dashboard & Profile Routes ---
  app.get('/api/admin/dashboard', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = ensureStore();
    const storedAdmin = readStoredAdmin();
    res.json({
      menu: store.menu,
      reservations: store.reservations,
      orders: store.orders,
      media: store.media,
      siteConfig: store.siteConfig,
      integrationStatus: getIntegrationStatus(),
      profile: {
        name: req.adminUser?.name || storedAdmin?.name || 'Administrator',
        email: req.adminUser?.sub || storedAdmin?.email || '',
        role: req.adminUser?.role || 'Administrator',
        lastLoginAt: storedAdmin?.lastLoginAt,
      },
      envManagedAuth: isEnvAdminConfigured(),
    });
  });

  app.put('/api/admin/profile', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { name, email } = req.body as { name?: string; email?: string };
    const cleanName = String(name ?? '').trim();
    const cleanEmail = String(email ?? '').trim().toLowerCase();

    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Valid name and email address are required.' });
      return;
    }

    if (isEnvAdminConfigured()) {
      res.status(400).json({ error: 'Profile credentials are managed via environment variables.' });
      return;
    }

    const storedAdmin = readStoredAdmin();
    if (!storedAdmin) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    const updated: StoredAdminRecord = {
      ...storedAdmin,
      name: cleanName,
      email: cleanEmail,
    };
    saveStoredAdmin(updated);

    const token = signSessionToken({
      sub: updated.email,
      name: updated.name,
      role: updated.role,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      profile: {
        name: updated.name,
        email: updated.email,
        role: updated.role,
        lastLoginAt: updated.lastLoginAt,
      },
    });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    if (isEnvAdminConfigured()) {
      res.status(400).json({ error: 'Password is managed via ADMIN_PASSWORD environment variable.' });
      return;
    }
    const storedAdmin = readStoredAdmin();
    if (!storedAdmin) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !verifySecret(currentPassword, storedAdmin.passwordHash, storedAdmin.passwordSalt)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const nextPwd = hashSecret(newPassword);
    saveStoredAdmin({
      ...storedAdmin,
      passwordHash: nextPwd.hash,
      passwordSalt: nextPwd.salt,
    });

    res.json({ ok: true, message: 'Password updated securely.' });
  });

  app.post('/api/admin/generate-client-password', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    if (isEnvAdminConfigured()) {
      res.status(400).json({
        error: 'Password is managed via ADMIN_PASSWORD environment secret. Update it in Settings > Secrets.',
      });
      return;
    }
    const storedAdmin = readStoredAdmin();
    if (!storedAdmin) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnpqrstuvwxyz';
    const digits = '23456789';
    const symbols = '@#$%';
    const all = upper + lower + digits;
    const pick = (pool: string) => pool[crypto.randomInt(0, pool.length)];

    const generatedPassword = `KHC-${pick(upper)}${pick(lower)}${pick(digits)}${pick(upper)}-${pick(lower)}${pick(digits)}${pick(all)}${pick(symbols)}-${pick(upper)}${pick(all)}${pick(lower)}${pick(digits)}`;
    const nextRecoveryKey = `KC-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const nextPwd = hashSecret(generatedPassword);
    const nextRec = hashSecret(nextRecoveryKey);

    saveStoredAdmin({
      ...storedAdmin,
      passwordHash: nextPwd.hash,
      passwordSalt: nextPwd.salt,
      recoveryHash: nextRec.hash,
      recoverySalt: nextRec.salt,
    });

    res.json({
      ok: true,
      email: storedAdmin.email,
      password: generatedPassword,
      recoveryKey: nextRecoveryKey,
      message: 'New client security password generated and activated. Save or share it now—only its encrypted hash is stored on the server.',
    });
  });

  // --- Guest Reservations (POST public, PATCH/DELETE admin-protected) ---
  app.post('/api/reservations', async (req: Request, res: Response) => {
    const body = req.body as Partial<Reservation>;
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const date = String(body.date ?? '').trim();
    const time = String(body.time ?? '').trim();
    const guests = Number(body.guests ?? 2);
    const interest = String(body.interest ?? 'Coffee & Dining').trim();
    const specialRequest = String(body.specialRequest ?? '').trim();

    if (!name || !email || !phone || !date || !time || !Number.isFinite(guests) || guests < 1) {
      res.status(400).json({ error: 'Please complete all required reservation fields.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = ensureStore();
    const id = `RES-${Math.floor(1000 + Math.random() * 9000)}`;

    const whatsappStatus = store.siteConfig.automation.whatsappAutoReplyEnabled
      ? await dispatchWebhook(process.env.WHATSAPP_WEBHOOK_URL, {
          event: 'reservation.created',
          reservationId: id,
          customerName: name,
          phone,
          date,
          time,
          guests,
          template: store.siteConfig.automation.whatsappGreetingTemplate,
        })
      : 'not_configured';

    const emailStatus = store.siteConfig.automation.emailConfirmationEnabled
      ? await dispatchWebhook(process.env.EMAIL_WEBHOOK_URL, {
          event: 'reservation.created',
          reservationId: id,
          customerName: name,
          email,
          date,
          time,
          guests,
          subject: store.siteConfig.automation.emailSubjectTemplate,
        })
      : 'not_configured';

    const reservation: Reservation = {
      id,
      name,
      email,
      phone,
      guests,
      date,
      time,
      interest,
      specialRequest,
      status: 'Pending',
      followUpStatus: 'New',
      followUpNote: '',
      automationLog: { whatsappStatus, emailStatus },
      createdAt: new Date().toISOString(),
    };

    store.reservations.unshift(reservation);
    saveStore(store);

    res.status(201).json({ reservation });
  });

  app.patch('/api/reservations/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const updates = req.body as Partial<Reservation>;
    const store = ensureStore();
    const idx = store.reservations.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }

    const current = store.reservations[idx];
    const updated: Reservation = {
      ...current,
      status: updates.status ?? current.status,
      followUpStatus: updates.followUpStatus ?? current.followUpStatus,
      followUpNote: typeof updates.followUpNote === 'string' ? updates.followUpNote : current.followUpNote,
    };

    store.reservations[idx] = updated;
    saveStore(store);
    res.json({ reservation: updated });
  });

  app.delete('/api/reservations/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = ensureStore();
    const next = store.reservations.filter((r) => r.id !== id);
    if (next.length === store.reservations.length) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    store.reservations = next;
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Guest Pre-Orders (POST public, PATCH admin-protected) ---
  app.post('/api/orders', (req: Request, res: Response) => {
    const body = req.body as Partial<CafeOrder>;
    const customerName = String(body.customerName ?? '').trim();
    const customerPhone = String(body.customerPhone ?? '').trim();
    const customerEmail = String(body.customerEmail ?? '').trim();
    const orderType = body.orderType === 'Dine-In Pre-Order' ? 'Dine-In Pre-Order' : 'Takeaway Pickup';
    const items = Array.isArray(body.items) ? body.items : [];
    const notes = String(body.notes ?? '').trim();

    if (!customerName || !customerPhone || items.length === 0) {
      res.status(400).json({ error: 'Customer name, phone number, and at least one menu item are required.' });
      return;
    }

    const store = ensureStore();
    const verifiedItems = items
      .map((reqItem) => {
        const catalogItem = store.menu.find((m) => m.id === reqItem.id);
        const qty = Math.max(1, Math.min(20, Math.floor(Number(reqItem.quantity) || 1)));
        if (!catalogItem) return null;
        return {
          id: catalogItem.id,
          name: catalogItem.name,
          price: catalogItem.price,
          quantity: qty,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (verifiedItems.length === 0) {
      res.status(400).json({ error: 'No valid menu items were selected.' });
      return;
    }

    const total = Number(verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
    const newOrder: CafeOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName,
      customerPhone,
      customerEmail,
      orderType,
      items: verifiedItems,
      total,
      notes,
      status: 'Received',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(newOrder);
    saveStore(store);
    res.status(201).json({ order: newOrder });
  });

  app.patch('/api/orders/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const { status } = req.body as { status?: CafeOrder['status'] };
    const store = ensureStore();
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (status) {
      store.orders[idx] = { ...store.orders[idx], status };
      saveStore(store);
    }
    res.json({ order: store.orders[idx] });
  });

  // --- Menu Management (Admin-protected CRUD) ---
  app.post('/api/menu', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<MenuItem>;
    const name = String(body.name ?? '').trim();
    const category = body.category;
    const description = String(body.description ?? '').trim();
    const price = Number(body.price);
    const image = validateSafeUrl(body.image, INITIAL_STORE_DATA.menu[0].image);

    if (!name || !description || !['Coffee', 'Beverages', 'Fast Food', 'Desserts'].includes(String(category)) || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid item name, category, description, and positive price are required.' });
      return;
    }

    const store = ensureStore();
    const newItem: MenuItem = {
      id: `item-${Date.now().toString(36)}`,
      name,
      category: category as MenuItem['category'],
      description,
      price: Number(price.toFixed(2)),
      image,
      imagePosition: body.imagePosition || '50% 50%',
      imageScale: Number(body.imageScale) || 1,
      featured: Boolean(body.featured),
      tag: body.tag ? String(body.tag).trim() : undefined,
    };

    store.menu.unshift(newItem);
    saveStore(store);
    res.status(201).json({ item: newItem, menu: store.menu });
  });

  app.patch('/api/menu/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const updates = req.body as Partial<MenuItem>;
    const store = ensureStore();
    const idx = store.menu.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }

    const nextPrice = Number(updates.price);
    const current = store.menu[idx];
    const validCategories = ['Coffee', 'Beverages', 'Fast Food', 'Desserts'];
    store.menu[idx] = {
      ...current,
      name: typeof updates.name === 'string' && updates.name.trim() ? updates.name.trim() : current.name,
      category:
        updates.category && validCategories.includes(updates.category)
          ? updates.category
          : current.category,
      price: Number.isFinite(nextPrice) && nextPrice > 0 ? Number(nextPrice.toFixed(2)) : current.price,
      description:
        typeof updates.description === 'string' && updates.description.trim()
          ? updates.description.trim()
          : current.description,
      image: typeof updates.image === 'string' && updates.image.trim()
        ? validateSafeUrl(updates.image, current.image)
        : current.image,
      tag: typeof updates.tag === 'string' ? updates.tag.trim() || undefined : current.tag,
      featured: typeof updates.featured === 'boolean' ? updates.featured : current.featured,
    };
    saveStore(store);
    res.json({ item: store.menu[idx], menu: store.menu });
  });

  app.delete('/api/menu/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = ensureStore();
    const next = store.menu.filter((m) => m.id !== id);
    if (next.length === store.menu.length) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    store.menu = next;
    saveStore(store);
    res.json({ menu: store.menu });
  });

  // --- Full Site CMS Config Update (Admin-protected) ---
  app.put('/api/site-config', requireAdmin, (req: Request, res: Response) => {
    const updates = req.body as Partial<SiteConfig>;
    const store = ensureStore();

    // Sanitize CMS links before persisting
    if (updates.header?.navLinks) {
      updates.header.navLinks = updates.header.navLinks.map((link) => ({
        ...link,
        path: validateSafeUrl(link.path, '/'),
      }));
    }
    if (updates.header?.ctaLink) {
      updates.header.ctaLink = validateSafeUrl(updates.header.ctaLink, '/reserve');
    }
    if (updates.hero) {
      updates.hero.primaryCtaLink = validateSafeUrl(updates.hero.primaryCtaLink, '/menu');
      updates.hero.secondaryCtaLink = validateSafeUrl(updates.hero.secondaryCtaLink, '/reserve');
    }
    if (updates.footer?.quickLinks) {
      updates.footer.quickLinks = updates.footer.quickLinks.map((link) => ({
        ...link,
        path: validateSafeUrl(link.path, '/'),
      }));
    }

    store.siteConfig = mergeSiteConfig({ ...store.siteConfig, ...updates });
    saveStore(store);
    res.json({ siteConfig: store.siteConfig });
  });

  // --- Media Library Upload & Delete (Admin-protected, magic-byte & path-confined) ---
  app.post('/api/media/upload', requireAdmin, (req: Request, res: Response) => {
    const { name, mimeType, dataBase64, category } = req.body as {
      name?: string;
      mimeType?: string;
      dataBase64?: string;
      category?: MediaAsset['category'];
    };

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!mimeType || !allowedMimes.includes(mimeType) || !dataBase64) {
      res.status(400).json({ error: 'Only JPG, PNG, WebP, or GIF images are allowed.' });
      return;
    }

    const base64Body = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Body, 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
      return;
    }

    const detected = detectImageExtension(buffer, mimeType);
    if (!detected) {
      res.status(400).json({ error: 'File contents did not match the declared image format.' });
      return;
    }

    const safeFileName = `media-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${detected.ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination path.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);

    const store = ensureStore();
    const asset: MediaAsset = {
      id: `media-${Date.now().toString(36)}`,
      name: String(name ?? '').trim() || safeFileName,
      url: `/uploads/${safeFileName}`,
      category: category || 'Uploaded',
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      createdAt: new Date().toISOString(),
    };

    store.media.unshift(asset);
    saveStore(store);
    res.status(201).json({ asset, media: store.media });
  });

  app.delete('/api/media/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = ensureStore();
    const target = store.media.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }

    if (target.url.startsWith('/uploads/')) {
      const filePart = path.basename(target.url);
      const resolvedFile = path.resolve(UPLOADS_DIR, filePart);
      if (resolvedFile.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedFile)) {
        fs.unlinkSync(resolvedFile);
      }
    }

    store.media = store.media.filter((m) => m.id !== id);
    saveStore(store);
    res.json({ media: store.media });
  });

  // --- Public AI Concierge Route ---
  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI Concierge requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { message, history } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    const userPrompt = String(message ?? '').trim();
    if (!userPrompt) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const store = ensureStore();
    const { siteConfig, menu } = store;
    const menuSummary = menu
      .map(
        (item) =>
          `${item.name} (${item.category}): ${siteConfig.currencySymbol}${item.price.toFixed(2)} - ${item.description}`
      )
      .join('\n');

    const systemInstruction = `You are the friendly AI Cafe Concierge for ${siteConfig.brandName} ("${siteConfig.tagline}") located at ${siteConfig.address}, ${siteConfig.city}.
Hours: ${siteConfig.weekdayHours} | ${siteConfig.weekendHours}.
Phone: ${siteConfig.phone} | Email: ${siteConfig.email}.
Menu:\n${menuSummary}

Help guests pick coffee pairings, desserts, or food items, answer questions about ambience and hours, and guide them to use the "Reserve a Table" form on the website when they want to book. Keep replies warm, concise (2-4 sentences), and helpful.`;

    const transcript =
      Array.isArray(history) && history.length > 0
        ? `${history.slice(-6).map((h) => `${h.role === 'user' ? 'Guest' : 'Concierge'}: ${h.text}`).join('\n')}\nGuest: ${userPrompt}`
        : userPrompt;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: transcript,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Concierge returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : 'Unable to reach AI Concierge right now.';
      res.status(500).json({ error: errMessage });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kahani Cafe server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kahani Cafe server:', err);
  process.exit(1);
});
