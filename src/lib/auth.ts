import 'server-only';
import { cookies } from 'next/headers';
import { User } from './definitions';

// In a real app, use a library like 'jose' for JWTs or a proper session management library.
// For this project, we'll use a simple approach.
const secret = process.env.SESSION_SECRET || 'fallback-secret-for-local-dev-only-32-chars';

// Simple "encryption" for the demo using Base64 to ensure cookie-safe characters.
async function encrypt(payload: any) {
  const json = JSON.stringify(payload);
  return Buffer.from(json).toString('base64');
}

async function decrypt(input: string): Promise<any> {
  try {
    const json = Buffer.from(input, 'base64').toString('utf-8');
    return JSON.parse(json);
  } catch (error) {
    return null;
  }
}

export async function setSession(user: Omit<User, 'password'>) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session = await encrypt({ user, expires });

  const cookieStore = await cookies();
  cookieStore.set('session', session, { 
    expires, 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export async function getSession(): Promise<{ user: Omit<User, 'password'> } | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  if (!session) return null;
  
  const parsed = await decrypt(session);
  if (!parsed || new Date(parsed.expires) <= new Date()) {
    return null;
  }
  
  return parsed;
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}
