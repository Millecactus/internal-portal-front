import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkUserAuthentication } from '@/lib/api-request-utils';
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log(`Middleware intercepted: ${pathname}`);

  // Ignorer les fichiers statiques, les ressources Next.js, les API, /login et /login/azure-callback
  if (
    pathname.startsWith('/_next/') || // Ressources Next.js (CSS, JS, etc.)
    pathname.startsWith('/static/') || // Ton dossier public/static
    pathname.startsWith('/api/') || // Tes endpoints API
    pathname === '/login' || // La page de connexion
    pathname === '/login/azure-callback' // Le callback Azure
  ) {
    console.log("Go to next")
    return NextResponse.next();
  }

  // 🔥 Récupérer le token depuis les cookies HTTP-Only
  const accessToken = request.cookies.get('accessToken')?.value;

  if (!accessToken) {
    console.log('No access token found, redirecting to /login');
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const isAuthenticated = await checkUserAuthentication(accessToken);

  if (!isAuthenticated) {
    console.log('User is not authenticated, redirecting to /login');
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

// 🔥 Configuration du matcher pour exclure certaines routes
export const config = {
  matcher: '/((?!_next|static|api|login|login/azure-callback).*)',
};