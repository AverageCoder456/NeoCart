import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'cyberpunk_neon_cart_secret_key_2026';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'customer';
  username: string;
}

// Generate a JWT Token
export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

// Verify a JWT Token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (err) {
    return null;
  }
}

// Extract User from Request Cookies
export function getUserFromRequest(req: NextRequest): JWTPayload | null {
  const tokenCookie = req.cookies.get('token');
  if (!tokenCookie) return null;
  return verifyToken(tokenCookie.value);
}
