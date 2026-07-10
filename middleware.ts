import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/analytics')  ||
    pathname.startsWith('/sales')      ||
    pathname.startsWith('/inventory')  ||
    pathname.startsWith('/purchases')  ||
    pathname.startsWith('/finance')    ||
    pathname.startsWith('/accounting') ||
    pathname.startsWith('/hr')         ||
    pathname.startsWith('/reports')    ||
    pathname.startsWith('/profile')    ||
    pathname.startsWith('/settings');

  const isAuthRoute = pathname === '/login' || pathname === '/register';

  // ── Mock auth check (cookie set by login page) ──────────────────────────────
  const mockAuth = request.cookies.get('mock_auth')?.value;
  const isLoggedIn = mockAuth === '1';

  if (isProtectedRoute && !isLoggedIn) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/login';
    redirectUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthRoute && isLoggedIn) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/dashboard';
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|cobra_logo.png|dashboard_bg.png|api/).*)',
  ],
};
