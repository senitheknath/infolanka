import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import type { UserRole } from '../../../shared/src/index';

export const SESSION_COOKIE_NAME = 'taprofind_session';
export const DEFAULT_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export interface SessionUser {
  username: string;
  name: string;
  role: UserRole;
}

interface SessionRecord {
  user: SessionUser;
  expiresAt: number;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

export class SessionStore {
  private readonly sessions = new Map<string, SessionRecord>();
  private readonly ttlMs: number;

  constructor(ttlMs = DEFAULT_SESSION_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  create(user: SessionUser): { token: string; expiresAt: number } {
    this.pruneExpired();
    const token = crypto.randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + this.ttlMs;
    this.sessions.set(hashToken(token), { user, expiresAt });
    return { token, expiresAt };
  }

  private pruneExpired(now = Date.now()): void {
    if (this.sessions.size < 256) return;
    for (const [key, record] of this.sessions) {
      if (now >= record.expiresAt) {
        this.sessions.delete(key);
      }
    }
  }

  get(token: string): SessionUser | null {
    if (!token) return null;
    const key = hashToken(token);
    const record = this.sessions.get(key);
    if (!record) return null;
    if (Date.now() >= record.expiresAt) {
      this.sessions.delete(key);
      return null;
    }
    return record.user;
  }

  destroy(token: string): void {
    if (!token) return;
    this.sessions.delete(hashToken(token));
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const out: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      out[name] = decodeURIComponent(rawVal);
    } catch {
      out[name] = rawVal;
    }
  }
  return out;
}

export function getSessionTokenFromRequest(req: Request): string | null {
  const cookies = parseCookies(req.header('cookie'));
  const token = cookies[SESSION_COOKIE_NAME];
  return token && token.length > 0 ? token : null;
}

export function setSessionCookie(
  res: Response,
  token: string,
  ttlMs = DEFAULT_SESSION_TTL_MS,
): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ttlMs,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}
