import 'dotenv/config';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import User from '@/models/User';

const configuredSecret = process.env.JWT_SECRET;
if (!configuredSecret || configuredSecret.length < 32) {
  throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
}
const JWT_SECRET: string = configuredSecret;
export const AUTH_COOKIE_NAME = 'coop_token';

export interface TokenPayload {
  userId: string;
  username: string;
  email: string;
  role: string;
  name: string;
}

/**
 * Check if the user has superadmin privileges
 */
export function isSuperAdmin(user: TokenPayload | null): boolean {
  return !!user && user.role === 'superadmin';
}

/**
 * Check if the user has admin or superadmin privileges
 */
export function isAdminOrSuperAdmin(user: TokenPayload | null): boolean {
  return !!user && (user.role === 'admin' || user.role === 'superadmin');
}

/**
 * Hash plain password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Verify plain password against hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Sign JWT token for authenticated sessions
 */
export function generateToken(payload: TokenPayload, expiresIn: NonNullable<jwt.SignOptions['expiresIn']> = '7d'): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verify JWT token string
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Extract auth cookie from Request headers
 */
export function getAuthCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';').map((c) => c.trim());
  const tokenCookie = cookies.find((c) => c.startsWith(`${AUTH_COOKIE_NAME}=`));
  if (!tokenCookie) return null;

  return tokenCookie.substring(AUTH_COOKIE_NAME.length + 1);
}

/**
 * Verify request authentication from Cookie header.
 * Always resolves the fresh active user state and role from the database.
 */
export async function verifyAuth(request: Request): Promise<TokenPayload | null> {
  const token = getAuthCookie(request);
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded) return null;

  try {
    await connectDB();
    const dbUser = await User.findById(decoded.userId);
    if (!dbUser || dbUser.active === false) return null;
    return {
      userId: dbUser.id || (dbUser as any)._id,
      username: dbUser.username,
      email: dbUser.email,
      role: dbUser.role,
      name: dbUser.name,
    };
  } catch {
    return null;
  }
}

/**
 * Generate Set-Cookie header string for HTTP-only, secure, SameSite=Lax session
 */
export function createAuthCookieHeader(token: string, maxAgeSeconds: number = 7 * 24 * 60 * 60): string {
  const isProd = process.env.NODE_ENV === 'production';
  return `${AUTH_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax${
    isProd ? '; Secure' : ''
  }`;
}

/**
 * Generate Set-Cookie header to clear the auth session
 */
export function createClearAuthCookieHeader(): string {
  return `${AUTH_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}
