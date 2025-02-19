"use client"
import { LoginForm } from "@/components/login-form"
import { checkUserAuthentication } from "@/lib/api-request-utils";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Utilisation de 'next/navigation' au lieu de 'next/router'

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    const accessToken = sessionStorage.getItem('accessToken') || document.cookie.split('; ').find(row => row.startsWith('accessToken='))?.split('=')[1] || null;
    
    if (accessToken) {
      checkUserAuthentication(accessToken).then(isAuthenticated => {
        if (isAuthenticated) {
          router.push('/dashboard');
        }
      }).catch(error => {
        console.error('Erreur lors de la vérification de l\'authentification:', error);
      });
    }
  }, []);

  return (
    <div className="flex h-screen w-full items-center justify-center px-4">
      <LoginForm />
    </div>
  );
}
