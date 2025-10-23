# Guide de gestion du Refresh Token

## Vue d'ensemble

Ce guide explique la nouvelle implémentation de la gestion du refresh token dans l'application. Cette solution permet d'éviter les redirections inutiles vers la page de login quand le token d'accès expire.

## Fonctionnalités principales

### 1. Gestion automatique du refresh token

- **Détection d'expiration** : Le système vérifie automatiquement si le token d'accès est expiré avant chaque requête
- **Refresh automatique** : Si le token est expiré, le système tente automatiquement de le rafraîchir avec le refresh token
- **Queue de requêtes** : Les requêtes multiples pendant un refresh sont mises en queue pour éviter les conflits

### 2. Protection contre les boucles infinies

- **Variable de contrôle** : `isRefreshing` empêche les refresh multiples simultanés
- **Queue de gestion** : Les requêtes en attente sont traitées une fois le refresh terminé
- **Gestion d'erreur** : En cas d'échec du refresh, l'utilisateur est redirigé vers le login

### 3. Composants de protection

- **AuthGuard** : Composant React pour protéger les routes avec gestion du refresh token
- **useAuth Hook** : Hook personnalisé pour gérer l'état d'authentification
- **Fonctions utilitaires** : Fonctions centralisées pour la gestion des tokens

## Architecture

### Fichiers principaux

1. **`lib/api-request-utils.ts`** : Logique principale de gestion du refresh token
2. **`hooks/use-auth.tsx`** : Hook React pour l'état d'authentification
3. **`components/auth-guard.tsx`** : Composant de protection des routes
4. **`middleware.ts`** : Middleware Next.js avec gestion du refresh token

### Fonctions clés

```typescript
// Refresh automatique du token
async function refreshAccessToken(): Promise<string | null>

// Vérification d'expiration du token
function isTokenExpired(token: string): boolean

// Nettoyage des tokens (logout)
export function clearTokens(): void

// Hook d'authentification
export function useAuth(): UseAuthReturn
```

## Utilisation

### Protection d'une page normale

```tsx
import { AuthGuard } from "@/components/auth-guard"

export default function DashboardPage() {
  return (
    <AuthGuard requireAuth={true}>
      {/* Contenu de la page */}
    </AuthGuard>
  )
}
```

### Protection d'une page admin

```tsx
import { AuthGuard } from "@/components/auth-guard"

export default function AdminPage() {
  return (
    <AuthGuard requireAuth={true} requireAdmin={true}>
      {/* Contenu de la page admin */}
    </AuthGuard>
  )
}
```

### Utilisation du hook useAuth

```tsx
import { useAuth } from "@/hooks/use-auth"

function MyComponent() {
  const { isAuthenticated, isLoading, user, logout } = useAuth()

  if (isLoading) {
    return <div>Chargement...</div>
  }

  if (!isAuthenticated) {
    return <div>Non authentifié</div>
  }

  return (
    <div>
      <p>Bienvenue {user?.firstname}</p>
      <button onClick={logout}>Déconnexion</button>
    </div>
  )
}
```

## Flux de fonctionnement

### 1. Requête API normale

1. Vérification si le token est expiré
2. Si expiré, tentative de refresh automatique
3. Si refresh réussi, retry de la requête originale
4. Si refresh échoue, redirection vers login

### 2. Vérification d'authentification

1. Appel à `/users/check-auth`
2. Si 401, tentative de refresh
3. Si refresh réussi, retry de la vérification
4. Si refresh échoue, retour false

### 3. Protection de route

1. Vérification de l'authentification avec le hook useAuth
2. Affichage d'un loader pendant la vérification
3. Redirection automatique si non authentifié
4. Vérification des permissions admin si nécessaire

## Avantages

1. **Expérience utilisateur améliorée** : Plus de redirections inutiles vers le login
2. **Sécurité maintenue** : Gestion appropriée des tokens expirés
3. **Performance optimisée** : Queue de requêtes pour éviter les conflits
4. **Code maintenable** : Logique centralisée et réutilisable

## Points d'attention

1. **Endpoint de refresh** : Assurez-vous que l'endpoint `/users/refresh-token` existe côté API
2. **Gestion d'erreur** : Les erreurs de refresh sont gérées automatiquement
3. **Sécurité** : Les tokens sont nettoyés automatiquement en cas d'échec
4. **Compatibilité** : Le système est compatible avec l'architecture existante

## Migration

Pour migrer une page existante vers le nouveau système :

1. Importer `AuthGuard` depuis `@/components/auth-guard`
2. Wrapper le contenu de la page avec `<AuthGuard requireAuth={true}>`
3. Pour les pages admin, ajouter `requireAdmin={true}`
4. Supprimer la logique d'authentification manuelle si elle existe

## Tests

Pour tester le système :

1. Connectez-vous normalement
2. Attendez que le token expire (ou modifiez manuellement le token)
3. Naviguez dans l'application
4. Vérifiez que les requêtes fonctionnent toujours sans redirection vers le login
5. Testez le logout pour vérifier le nettoyage des tokens 