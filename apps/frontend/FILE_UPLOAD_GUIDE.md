# Guide d'utilisation du composant FileUpload

## Vue d'ensemble

Le composant `FileUpload` est un composant réutilisable qui permet d'uploader des fichiers vers S3 via votre API backend. Il gère automatiquement le processus en 3 étapes :

1. **Initialisation** : Appel à `/edrm-storage/files/init` pour préparer l'upload
2. **Upload S3** : Envoi du fichier vers S3 via l'URL presignée
3. **Finalisation** : Appel à `/edrm-storage/files/:fileId/complete` pour confirmer l'upload

## Utilisation basique

```tsx
import { FileUpload } from "@/components/ui/file-upload"

function MyComponent() {
  const [fileId, setFileId] = useState<string | null>(null)

  return (
    <FileUpload
      value={fileId}
      onChange={setFileId}
      accept="image/*"
      placeholder="Glissez-déposez une image"
    />
  )
}
```

## Props disponibles

| Prop | Type | Défaut | Description |
|------|------|---------|-------------|
| `value` | `string \| undefined` | - | L'ID du fichier actuellement sélectionné |
| `onChange` | `(fileId: string \| null) => void` | - | Callback appelé quand un fichier est uploadé ou supprimé |
| `accept` | `string` | `"image/*"` | Types de fichiers acceptés (ex: "image/*", ".pdf,.doc") |
| `maxSize` | `number` | `10485760` (10MB) | Taille maximale en bytes |
| `className` | `string` | - | Classes CSS additionnelles |
| `disabled` | `boolean` | `false` | Désactive le composant |
| `placeholder` | `string` | "Glissez-déposez un fichier..." | Texte d'aide |
| `entityName` | `string` | `"default"` | Nom de l'entité pour l'organisation des fichiers |
| `tenantId` | `string` | `"default"` | ID du tenant pour la séparation des données |

## Fonctionnalités

### Drag & Drop
- Glissez-déposez un fichier directement sur la zone d'upload
- Validation automatique du type et de la taille
- Feedback visuel pendant le drag

### Sélection manuelle
- Bouton pour ouvrir le sélecteur de fichiers
- Support de tous les types de fichiers configurés

### Barre de progression
- Affichage de l'avancement de l'upload
- Pourcentage de progression en temps réel
- Gestion des erreurs avec messages explicites

### Validation
- Vérification du type MIME
- Contrôle de la taille maximale
- Messages d'erreur personnalisés

## Exemples d'utilisation

### Upload d'images pour un événement

```tsx
<FileUpload
  value={event.imageFileId}
  onChange={(fileId) => setEvent({ ...event, imageFileId: fileId || '' })}
  accept="image/*"
  entityName="event"
  tenantId="company-123"
  placeholder="Ajoutez une image pour votre événement"
/>
```

### Upload de documents avec validation stricte

```tsx
<FileUpload
  value={document.fileId}
  onChange={setDocumentFileId}
  accept=".pdf,.doc,.docx"
  maxSize={5 * 1024 * 1024} // 5MB
  entityName="document"
  placeholder="Sélectionnez un document PDF, Word ou DOC"
/>
```

### Composant désactivé

```tsx
<FileUpload
  value={fileId}
  onChange={setFileId}
  disabled={isProcessing}
  placeholder="Upload temporairement désactivé"
/>
```

## Gestion des erreurs

Le composant gère automatiquement les erreurs courantes :

- **Type de fichier invalide** : Affichage du message d'erreur avec les types acceptés
- **Fichier trop volumineux** : Message avec la taille maximale autorisée
- **Erreur réseau** : Gestion des timeouts et erreurs de connexion
- **Erreur serveur** : Affichage des messages d'erreur du backend

## Architecture backend requise

Votre API doit implémenter ces endpoints :

### 1. Initialisation de l'upload
```
POST /edrm-storage/files/init
Body: {
  originalName: string,
  mimeType: string,
  size: number,
  tenantId: string,
  entityName: string,
  entityId: string,
  provider: 'S3',
  metadata?: object,
  tags?: string[]
}
```

### 2. Finalisation de l'upload
```
POST /edrm-storage/files/:fileId/complete
```

## Intégration avec S3

Le composant est conçu pour fonctionner avec AWS S3 et les URLs presignées. Assurez-vous que votre backend :

1. Génère des URLs presignées valides
2. Configure correctement les permissions S3
3. Gère l'expiration des URLs presignées
4. Valide les fichiers côté serveur

## Personnalisation

### Styles CSS
Utilisez la prop `className` pour personnaliser l'apparence :

```tsx
<FileUpload
  className="border-2 border-blue-500 bg-blue-50"
  // ... autres props
/>
```

### Messages d'erreur
Les messages d'erreur sont gérés par le hook `useFileUpload` et peuvent être personnalisés dans le composant.

## Dépannage

### L'upload ne démarre pas
- Vérifiez que l'endpoint `/edrm-storage/files/init` est accessible
- Contrôlez les logs du navigateur pour les erreurs CORS
- Assurez-vous que le fichier respecte les contraintes de taille et de type

### Erreur lors de l'upload vers S3
- Vérifiez la validité de l'URL presignée
- Contrôlez les permissions S3 du bucket
- Vérifiez l'expiration de l'URL presignée

### Le fichier n'est pas finalisé
- Vérifiez que l'endpoint `/edrm-storage/files/:fileId/complete` fonctionne
- Contrôlez les logs du backend pour les erreurs de finalisation
