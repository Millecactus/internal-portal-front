# Implémentation du système d'upload de fichiers

## Vue d'ensemble

Ce système remplace l'ancien champ `imageUrl` par un système d'upload de fichiers complet qui :

1. **Upload vers S3** : Gère l'upload sécurisé vers AWS S3
2. **Stockage d'ID** : Stocke l'ID du fichier au lieu de l'URL
3. **Composant réutilisable** : Peut être utilisé dans tous les formulaires
4. **Validation intelligente** : Valide les types et tailles de fichiers selon le contexte

## Architecture

### Composants créés

- **`FileUpload`** : Composant principal d'upload avec drag & drop
- **`Progress`** : Barre de progression pour l'upload
- **`useFileUpload`** : Hook personnalisé pour la logique d'upload
- **`FileUploadExample`** : Composant d'exemple et de démonstration

### Fichiers de configuration

- **`file-upload-config.ts`** : Configuration des types de fichiers et entités
- **`FILE_UPLOAD_GUIDE.md`** : Guide d'utilisation complet

## Processus d'upload

### 1. Initialisation
```typescript
POST /edrm-storage/files/init
{
  originalName: "image.jpg",
  mimeType: "image/jpeg",
  size: 1024000,
  tenantId: "default",
  entityName: "event",
  entityId: "temp",
  provider: "S3"
}
```

### 2. Upload vers S3
- Récupération de l'URL presignée depuis la réponse d'initialisation
- Upload du fichier vers S3 via FormData
- Gestion des champs requis par S3

### 3. Finalisation
```typescript
POST /edrm-storage/files/:fileId/complete
```

## Modifications apportées

### Dans `app/admin/events/page.tsx`

1. **Interface Event** : Changement de `imageUrl?: string` vers `imageFileId?: string`
2. **Formulaire de création** : Remplacement de l'input URL par le composant `FileUpload`
3. **Formulaire d'édition** : Même remplacement
4. **Affichage des images** : Utilisation de `/api/files/${fileId}` au lieu de l'URL directe

### Structure des données

**Avant :**
```typescript
interface Event {
  // ...
  imageUrl?: string // URL directe vers l'image
}
```

**Après :**
```typescript
interface Event {
  // ...
  imageFileId?: string // ID du fichier dans le système de stockage
}
```

## Configuration des entités

Le système utilise des configurations prédéfinies pour chaque type d'entité :

```typescript
export const ENTITY_FILE_CONFIGS = {
  event: {
    accept: "image/*",
    maxSize: 10 * 1024 * 1024, // 10MB
    entityName: "event",
    description: "Images d'événements"
  },
  // ... autres entités
}
```

## Utilisation dans d'autres composants

### Badges
```tsx
<FileUpload
  value={badge.imageFileId}
  onChange={(fileId) => setBadge({ ...badge, imageFileId: fileId || '' })}
  entityName="badge"
  accept="image/*"
/>
```

### Avatars utilisateurs
```tsx
<FileUpload
  value={user.avatarFileId}
  onChange={(fileId) => setUser({ ...user, avatarFileId: fileId || '' })}
  entityName="avatar"
  accept="image/*"
/>
```

### Documents
```tsx
<FileUpload
  value={document.fileId}
  onChange={(fileId) => setDocument({ ...document, fileId: fileId || '' })}
  entityName="document"
  accept=".pdf,.doc,.docx"
/>
```

## API Route pour servir les fichiers

### `app/api/files/[fileId]/route.ts`

Cette route sert les fichiers depuis S3. Actuellement, elle retourne une erreur 501 car la logique de récupération des URLs n'est pas encore implémentée.

**À implémenter :**
1. Récupération de l'URL du fichier depuis la base de données
2. Redirection vers l'URL S3 ou streaming du contenu
3. Gestion des permissions et de la sécurité

## Sécurité et bonnes pratiques

### Validation côté client
- Type MIME
- Taille du fichier
- Extensions autorisées

### Validation côté serveur
- Vérification des types de fichiers
- Contrôle des tailles
- Sanitisation des noms de fichiers

### Gestion des erreurs
- Messages d'erreur explicites
- Fallback vers des images par défaut
- Logs détaillés pour le débogage

## Migration des données existantes

### Étape 1 : Mise à jour des interfaces
Tous les composants utilisant `imageUrl` doivent être mis à jour vers `imageFileId`.

### Étape 2 : Migration des données
Les URLs existantes peuvent être converties en IDs de fichiers via un script de migration.

### Étape 3 : Mise à jour des composants
Remplacer tous les champs d'URL par le composant `FileUpload`.

## Tests et validation

### Composants à tester
1. **FileUpload** : Upload, validation, erreurs
2. **useFileUpload** : Logique d'upload, gestion des états
3. **Intégration** : Formulaires d'événements, badges, etc.

### Scénarios de test
1. Upload d'image valide
2. Upload de fichier invalide (type/taille)
3. Gestion des erreurs réseau
4. Validation des formulaires
5. Affichage des images uploadées

## Dépendances

### NPM packages
- `@radix-ui/react-progress` : Composant de barre de progression

### Composants UI existants
- `Button`, `Card`, `Label` : Composants de base
- `cn` : Utilitaire de classes CSS

## Prochaines étapes

1. **Implémentation de l'API route** : Récupération des URLs depuis S3
2. **Migration des autres composants** : Badges, avatars, etc.
3. **Tests complets** : Validation de tous les scénarios
4. **Documentation utilisateur** : Guide pour les développeurs
5. **Optimisations** : Compression d'images, cache, etc.

## Support et maintenance

### Logs
- Console du navigateur pour les erreurs côté client
- Logs du serveur pour les erreurs d'upload
- Logs S3 pour les problèmes de stockage

### Monitoring
- Taux de succès des uploads
- Temps de traitement
- Erreurs courantes
- Utilisation du stockage

### Mise à jour
- Configuration des types de fichiers
- Limites de taille
- Nouveaux types d'entités
- Améliorations de sécurité
