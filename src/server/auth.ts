import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getAdminSetting, setAdminSetting } from './db.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function issueAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 8 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!constantTimeEquals(sig, expectedSig)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function getAdminAuthState(authHeader?: string) {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const storedHash = getAdminSetting('admin_passcode_hash');
  const isConfiguredViaEnv = Boolean(envPasscode);
  const isClaimed = isConfiguredViaEnv || Boolean(storedHash);

  let isAuthenticated = false;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    isAuthenticated = verifyAdminToken(token);
  }

  return {
    isConfiguredViaEnv,
    isClaimed,
    isAuthenticated,
  };
}

export function claimAdminPasscode(passcode: string): { ok: true; token: string } | { ok: false; error: string } {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    return { ok: false, error: 'Admin passcode is already configured via environment secrets.' };
  }
  const existing = getAdminSetting('admin_passcode_hash');
  if (existing) {
    return { ok: false, error: 'Admin passcode has already been claimed. Please sign in.' };
  }
  if (typeof passcode !== 'string' || passcode.trim().length < 6) {
    return { ok: false, error: 'Passcode must be at least 6 characters long.' };
  }
  const hashed = hashPasscode(passcode.trim());
  setAdminSetting('admin_passcode_hash', hashed);
  return { ok: true, token: issueAdminToken() };
}

export function authenticateAdminPasscode(passcode: string): { ok: true; token: string } | { ok: false; error: string } {
  if (typeof passcode !== 'string' || !passcode.trim()) {
    return { ok: false, error: 'Passcode is required.' };
  }
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!constantTimeEquals(passcode.trim(), envPasscode)) {
      return { ok: false, error: 'Invalid admin passcode.' };
    }
    return { ok: true, token: issueAdminToken() };
  }

  const storedHash = getAdminSetting('admin_passcode_hash');
  if (!storedHash) {
    return { ok: false, error: 'Admin passcode is not set up yet. Please claim an admin passcode first.' };
  }
  if (!verifyPasscodeHash(passcode.trim(), storedHash)) {
    return { ok: false, error: 'Invalid admin passcode.' };
  }
  return { ok: true, token: issueAdminToken() };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}
