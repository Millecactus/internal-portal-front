import { hasPermission, hasRole, ROLES, PERMISSIONS } from "./roles-utils";

// Variable pour éviter les boucles infinies de refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value: any) => void; reject: (error: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

// Fonction utilitaire pour récupérer le token d'accès
export function getAccessToken(): string | null {
  return sessionStorage.getItem('accessToken') ||
    document.cookie.split('; ').find(row => row.startsWith('accessToken='))?.split('=')[1] || null;
}

// Fonction utilitaire pour récupérer le refresh token
export function getRefreshToken(): string | null {
  return sessionStorage.getItem('refreshToken') ||
    document.cookie.split('; ').find(row => row.startsWith('refreshToken='))?.split('=')[1] || null;
}

// Fonction utilitaire pour sauvegarder les tokens
export function saveTokens(accessToken: string, refreshToken: string): void {
  sessionStorage.setItem('accessToken', accessToken);
  sessionStorage.setItem('refreshToken', refreshToken);

  document.cookie = `accessToken=${accessToken}; path=/;`;
  document.cookie = `refreshToken=${refreshToken}; path=/;`;
}

// Fonction pour nettoyer les tokens (logout)
export function clearTokens(): void {
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  sessionStorage.removeItem('user');

  // Supprimer les cookies
  document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = 'refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = 'user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

// Fonction pour vérifier si un token est expiré (approximatif)
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error parsing token:', error);
    return true; // Considérer comme expiré en cas d'erreur
  }
}

// Fonction pour rafraîchir le token
async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      console.log('No refresh token found');
      return null;
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
      credentials: 'include',
    });

    if (!response.ok) {
      console.log('Refresh token failed');
      return null;
    }

    const data = await response.json();
    const newAccessToken = data.accessToken;
    const newRefreshToken = data.refreshToken;

    // Mettre à jour les tokens
    saveTokens(newAccessToken, newRefreshToken);

    return newAccessToken;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
}

export async function fetchAPI(endpoint: string, options: RequestInit = {}): Promise<Response> {
  try {
    const url = `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`;

    // Récupérer le token depuis sessionStorage ou cookies
    let accessToken = getAccessToken();

    // Si pas d'access token, essayer de rafraîchir avec le refresh token
    if (!accessToken) {
      console.log('No access token found, attempting to refresh...');
      const newToken = await refreshAccessToken();
      if (newToken) {
        accessToken = newToken;
      }
    }

    // Vérifier si le token est expiré et essayer de le rafraîchir si nécessaire
    if (accessToken && isTokenExpired(accessToken)) {
      console.log('Token is expired, attempting to refresh');
      const newToken = await refreshAccessToken();
      if (newToken) {
        accessToken = newToken;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Content-Type': 'application/json',
        ...(accessToken && { 'Authorization': `Bearer ${accessToken}` }),
      },
      credentials: 'include', // 🔥 Envoie automatiquement les cookies HTTP-Only
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Si on est déjà en train de rafraîchir, ajouter à la queue
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(() => {
            return fetchAPI(endpoint, options);
          });
        }

        isRefreshing = true;

        try {
          const newToken = await refreshAccessToken();

          if (newToken) {
            processQueue(null, newToken);
            // Retenter la requête avec le nouveau token
            return fetchAPI(endpoint, options);
          } else {
            processQueue(new Error('Failed to refresh token'));
            // Si le refresh échoue, rediriger vers login
            const currentPath = encodeURIComponent(window.location.pathname);
            window.location.href = `/login?redirectUrl=${currentPath}`;
            throw new Error('Authentication failed');
          }
        } finally {
          isRefreshing = false;
        }
      } else {
        throw new Error(`Request failed with status ${response.status}`);
      }
    }

    return response;
  } catch (error) {
    console.error('Error in fetchAPI:', error);
    throw error;
  }
}

export async function fetchWithoutAuth(endpoint: string, options: RequestInit = {}): Promise<Response> {
  try {
    const url = `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response;
  } catch (error) {
    console.error('Error in fetchWithoutAuth:', error);
    throw error;
  }
}

export async function checkUserAuthentication(accessToken: string | null): Promise<boolean> {
  // Si pas d'access token, essayer de rafraîchir avec le refresh token
  if (!accessToken) {
    console.log('No access token found, attempting to refresh...');
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retenter la vérification avec le nouveau token
      return checkUserAuthentication(newToken);
    }
    return false;
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/check-auth`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Essayer de rafraîchir le token
        const newToken = await refreshAccessToken();
        if (newToken) {
          // Retenter la vérification avec le nouveau token (sans récursion)
          const retryResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/check-auth`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${newToken}`,
              'Content-Type': 'application/json',
            },
          });

          if (retryResponse.ok) {
            const retryData = await retryResponse.json();
            return retryData.result === "ok";
          }
        }
      }
      return false;
    }

    const data = await response.json();
    return data.result === "ok";
  } catch (error) {
    console.error('Error checking user authentication:', error);
    return false;
  }
}

export async function checkUserAdmin(accessToken: string | null): Promise<boolean> {
  console.log("Checking user admin");
  // Si pas d'access token, essayer de rafraîchir avec le refresh token
  if (!accessToken) {
    console.log("No access token found, attempting to refresh...");
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retenter la vérification avec le nouveau token
      return checkUserAdmin(newToken);
    }
    return false;
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Essayer de rafraîchir le token
        const newToken = await refreshAccessToken();
        if (newToken) {
          // Retenter la vérification avec le nouveau token (sans récursion)
          const retryResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${newToken}`,
              'Content-Type': 'application/json',
            },
          });

          if (retryResponse.ok) {
            const retryData = await retryResponse.json();
            console.log("retryData", retryData);
            const isAdmin = await hasRole(retryData, ROLES.ADMIN);
            const hasAdminPermission = await hasPermission(retryData, PERMISSIONS.ADMIN_ACCESS);
            console.log("isAdmin", isAdmin);
            console.log("hasAdminPermission", hasAdminPermission);
            return isAdmin && hasAdminPermission;
          }
        }
      }
      console.log("Response not ok");
      return false;
    }

    const data = await response.json();
    console.log("data", data);
    const isAdmin = await hasRole(data, ROLES.ADMIN);
    const hasAdminPermission = await hasPermission(data, PERMISSIONS.ADMIN_ACCESS);
    console.log("isAdmin", isAdmin);
    console.log("hasAdminPermission", hasAdminPermission);
    return isAdmin && hasAdminPermission;
  } catch (error) {
    console.error('Error checking user admin:', error);
    return false;
  }
}