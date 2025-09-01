"use client"
import { LoginForm } from "@/components/login-form"
import { checkUserAuthentication } from "@/lib/api-request-utils";
import { ThemeProvider } from "@/components/theme-provider";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Utilisation de 'next/navigation' au lieu de 'next/router'

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    let accessToken = null;
    try {
      accessToken = sessionStorage.getItem('accessToken');
    } catch (error) {
      console.error('Erreur lors de l\'accès à sessionStorage:', error);
    }

    if (!accessToken) {
      const cookieToken = document.cookie.split('; ').find(row => row.startsWith('accessToken='))?.split('=')[1];
      accessToken = cookieToken || null;
    }

    // Gestion du redirectUrl
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirectUrl');

    if (redirectUrl) {
      // Stocker le redirectUrl dans un cookie
      document.cookie = `redirectUrl=${encodeURIComponent(redirectUrl)}; path=/; SameSite=Lax`;

      // Nettoyer l'URL
      urlParams.delete('redirectUrl');
      const newUrl = window.location.pathname + (urlParams.toString() ? `?${urlParams.toString()}` : '');
      window.history.replaceState({}, '', newUrl);
    }

    if (accessToken) {
      checkUserAuthentication(accessToken).then(isAuthenticated => {
        if (isAuthenticated) {
          const storedRedirectUrl = document.cookie
            .split('; ')
            .find(row => row.startsWith('redirectUrl='))
            ?.split('=')[1];

          // Nettoyer uniquement le cookie redirectUrl
          if (storedRedirectUrl) {
            document.cookie = 'redirectUrl=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          }

          router.push(storedRedirectUrl ? decodeURIComponent(storedRedirectUrl) : '/dashboard');
        }
      }).catch(error => {
        console.error('Erreur lors de la vérification de l\'authentification:', error);
      });
    }
  }, [router]);

  return (
    <ThemeProvider defaultTheme="system" storageKey="login-theme">
      <LoginForm />
    </ThemeProvider>
  );
}
