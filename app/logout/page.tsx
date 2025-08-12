'use client'
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { clearTokens } from '@/lib/api-request-utils';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Utiliser la fonction centralisée pour nettoyer les tokens
    clearTokens();

    // Rediriger vers la page de connexion
    router.push('/login');
  }, [router]);

  return null;
}
