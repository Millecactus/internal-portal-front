# Guide d'utilisation du système d'autorisation générique

## Vue d'ensemble

Le composant `AuthGuard` a été refactorisé pour être plus générique et flexible. Il permet maintenant de spécifier les rôles et permissions requis pour chaque ressource.

## Interface du composant AuthGuard

```typescript
interface AuthGuardProps {
    children: React.ReactNode;
    requireAuth?: boolean;           // Vérifier l'authentification (défaut: true)
    requiredRoles?: Role[];          // Rôles requis (au moins un)
    requiredPermissions?: string[];  // Permissions requises (au moins une)
}
```

## Logique d'autorisation

- **Rôles** : L'utilisateur doit posséder **au moins un** des rôles spécifiés (logique OR)
- **Permissions** : L'utilisateur doit posséder **au moins une** des permissions spécifiées (logique OR)
- **Combinaison** : L'utilisateur doit avoir **à la fois** un rôle requis ET une permission requise (logique AND)

## Exemples d'utilisation

### 1. Page nécessitant uniquement l'authentification

```tsx
<AuthGuard requireAuth={true}>
    <MonComposant />
</AuthGuard>
```

### 2. Page nécessitant un rôle spécifique

```tsx
<AuthGuard 
    requireAuth={true} 
    requiredRoles={[ROLES.ADMIN]}
>
    <PageAdmin />
</AuthGuard>
```

### 3. Page nécessitant une permission spécifique

```tsx
<AuthGuard 
    requireAuth={true} 
    requiredPermissions={[PERMISSIONS.ADMIN_QUESTMANAGEMENT]}
>
    <PageQuetes />
</AuthGuard>
```

### 4. Page nécessitant plusieurs rôles (accès OR)

```tsx
<AuthGuard 
    requireAuth={true} 
    requiredRoles={[ROLES.ADMIN, ROLES.USER]}
>
    <PageRapports />
</AuthGuard>
```

### 5. Page nécessitant un rôle ET une permission

```tsx
<AuthGuard 
    requireAuth={true} 
    requiredRoles={[ROLES.ADMIN]}
    requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}
>
    <PageParametres />
</AuthGuard>
```

### 6. Page nécessitant plusieurs permissions (accès OR)

```tsx
<AuthGuard 
    requireAuth={true} 
    requiredPermissions={[
        PERMISSIONS.ADMIN_ACCESS, 
        PERMISSIONS.ADMIN_QUESTMANAGEMENT
    ]}
>
    <PageAvancee />
</AuthGuard>
```

## Rôles et permissions disponibles

### Rôles
```typescript
export const ROLES = {
    ADMIN: 'Admin',
    USER: 'User',
} as const;
```

### Permissions
```typescript
export const PERMISSIONS = {
    ADMIN_ACCESS: 'Admin_Access',
    ADMIN_QUESTMANAGEMENT: 'Admin_QuestManagement',
} as const;
```

## Comportement en cas d'accès refusé

Si l'utilisateur n'a pas les autorisations requises :
1. Il est automatiquement redirigé vers `/dashboard`
2. Un message de log est affiché dans la console
3. Le composant affiche un spinner pendant la vérification

## Migration depuis l'ancien système

### Avant (ancien système)
```tsx
<AuthGuard requireAuth={true} requireAdmin={true}>
    <MonComposant />
</AuthGuard>
```

### Après (nouveau système)
```tsx
<AuthGuard 
    requireAuth={true} 
    requiredRoles={[ROLES.ADMIN]}
    requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}
>
    <MonComposant />
</AuthGuard>
```

## Débogage

Le composant `DebugTokens` affiche en temps réel :
- L'état des tokens d'authentification
- Les données utilisateur
- Le statut admin
- Les rôles et permissions de l'utilisateur

Il est visible uniquement en mode développement.

## Bonnes pratiques

1. **Soyez spécifique** : Utilisez les permissions les plus granulaires possible
2. **Évitez la sur-ingénierie** : N'ajoutez pas de permissions inutiles
3. **Documentez** : Commentez les choix d'autorisation dans votre code
4. **Testez** : Vérifiez que les autorisations fonctionnent avec différents utilisateurs
