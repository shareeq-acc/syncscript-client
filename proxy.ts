import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { TOKEN_KEY } from './lib/constants';

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const publicPaths = ['/', '/login', '/register', '/forgot-password', '/reset-password'];
  const privatePaths = ['/profile'];
  const isPublicPath = publicPaths.includes(path);
  const isPrivatePath = privatePaths.includes(path);

  const token = request.cookies.get(TOKEN_KEY)?.value || '';

  if (path === '/verify-otp') return NextResponse.next();

  // Public pages (including landing /) are visible to everyone
  if (isPublicPath) return NextResponse.next();

  // Private pages require auth
  if (isPrivatePath && !token) return NextResponse.redirect(new URL('/login', request.nextUrl));

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-otp',
    '/profile',
  ],
};
