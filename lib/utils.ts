import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export function getUser() {
  // Essayer de récupérer l'utilisateur à partir de sessionStorage
  const userFromSession = sessionStorage.getItem('user');
  if (userFromSession) {
    return JSON.parse(userFromSession);
  }


  // Retourner null si l'utilisateur n'est trouvé ni dans sessionStorage ni dans l'état
  return userFromSession;
}
