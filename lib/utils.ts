import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUser() {
  try {
    // Essayer de récupérer l'utilisateur à partir de sessionStorage
    const userFromSession = sessionStorage.getItem('user');
    if (userFromSession) {
      return JSON.parse(userFromSession);
    }
  } catch (error) {
    console.error("Erreur lors de l'accès à sessionStorage:", error);
  }

  // Retourner null si l'utilisateur n'est trouvé ni dans sessionStorage ni dans l'état
  return null;
}
