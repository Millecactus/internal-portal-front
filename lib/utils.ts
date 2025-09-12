import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUser() {
  try {
    if (typeof window !== 'undefined') {
      // Essayer d'abord localStorage (partagé entre onglets)
      if (typeof localStorage !== 'undefined') {
        const userFromLocal = localStorage.getItem('user');
        if (userFromLocal) {
          const parsedUser = JSON.parse(userFromLocal);
          return parsedUser;
        }
      }

      // Ensuite sessionStorage
      if (typeof sessionStorage !== 'undefined') {
        const userFromSession = sessionStorage.getItem('user');
        if (userFromSession) {
          const parsedUser = JSON.parse(userFromSession);
          // Copier vers localStorage pour les prochains onglets
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('user', userFromSession);
          }
          return parsedUser;
        }
      }

      // Enfin les cookies
      if (window.document.cookie && window.document.cookie.includes('user')) {
        const userFromCookie = window.document.cookie.split('; ').find(row => row.startsWith('user='));
        if (userFromCookie) {
          const userData = userFromCookie.split('=')[1];
          const parsedUser = JSON.parse(userData);
          // Sauvegarder dans localStorage et sessionStorage
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('user', userData);
          }
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem('user', userData);
          }
          return parsedUser;
        }
      }
    }
  } catch (error) {
    console.error("Erreur lors de l'accès au stockage:", error);
  }

  return null;
}