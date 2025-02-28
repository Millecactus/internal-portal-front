import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUser() {
  try {
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      const userFromSession = sessionStorage.getItem('user');
      if (userFromSession) {
        return JSON.parse(userFromSession);
      }
    }
  } catch (error) {
    console.error("Erreur lors de l'accès à sessionStorage:", error);
  }

  return null;
}