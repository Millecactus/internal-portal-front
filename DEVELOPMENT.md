# Guide de développement

## Démarrage rapide

### 1. Installation

```bash
# Installation de toutes les dépendances
npm run install:all
```

### 2. Développement

```bash
# Lance les deux apps en parallèle
npm run dev
```

- **Frontend** : http://localhost:3000 (cyan)
- **API** : http://localhost:3001 (magenta)

### 3. Build et production

```bash
# Build complet
npm run build

# Lancement en production
npm start
```

## Scripts disponibles

### Scripts du workspace

| Script | Description |
|--------|-------------|
| `npm run dev` | Lance les deux apps en mode développement |
| `npm run dev:api` | Lance seulement l'API |
| `npm run dev:frontend` | Lance seulement le frontend |
| `npm run build` | Build des deux apps |
| `npm run start` | Lance les deux apps en production |
| `npm run lint` | Linting du frontend |
| `npm run type-check` | Vérification des types |
| `npm run clean` | Nettoyage des builds |

### Scripts individuels

#### Frontend (apps/frontend/)

```bash
cd apps/frontend
npm run dev          # Développement
npm run build        # Build
npm run start        # Production
npm run lint         # Linting
npm run type-check   # Vérification des types
npm run clean        # Nettoyage
```

#### API (apps/api/)

```bash
cd apps/api
npm run dev          # Développement
npm run build        # Build
npm run start        # Production
npm run lint         # Linting
npm run type-check   # Vérification des types
npm run clean        # Nettoyage
```

#### Package partagé (packages/shared/)

```bash
cd packages/shared
npm run dev          # Développement avec watch
npm run build        # Build
npm run clean        # Nettoyage
npm run lint         # Linting
```

## Architecture du monorepo

### Structure des dossiers

```
internal-portal-monorepo/
├── apps/
│   ├── frontend/          # Next.js App
│   │   ├── app/          # App Router
│   │   ├── components/   # Composants React
│   │   ├── lib/         # Utilitaires frontend
│   │   ├── types/       # Types frontend
│   │   └── package.json
│   └── api/              # Express API
│       ├── src/         # Code source
│       │   ├── modules/ # Modules API
│       │   └── bin/     # Point d'entrée
│       └── package.json
├── packages/
│   └── shared/           # Code partagé
│       ├── src/
│       │   ├── types/    # Types partagés
│       │   ├── utils/    # Utilitaires partagés
│       │   └── config/   # Configuration partagée
│       └── package.json
├── package.json          # Configuration workspace
└── tsconfig.json         # Configuration TypeScript racine
```

### Code partagé

Le package `@shared` contient :

- **Types** : Types TypeScript communs entre frontend et API
- **Utils** : Fonctions utilitaires (formatage, validation, etc.)
- **Config** : Constantes et configuration partagée

#### Utilisation des types partagés

```typescript
// Dans le frontend
import { User, Project, Asset } from '@shared/types';
import { formatDate, formatCurrency } from '@shared/utils';
import { STATUS, PRIORITY } from '@shared/config';

// Dans l'API
import { User, Project, Asset } from '@shared/types';
import { isValidEmail, validatePagination } from '@shared/utils';
import { ERROR_CODES, ERROR_MESSAGES } from '@shared/config';
```

## Développement

### Ajout de nouvelles fonctionnalités

1. **Types** : Ajouter dans `packages/shared/src/types/`
2. **Utils** : Ajouter dans `packages/shared/src/utils/`
3. **Config** : Ajouter dans `packages/shared/src/config/`
4. **Build** : `npm run shared:build`

### Ajout de dépendances

```bash
# Dépendance pour le frontend
npm install package-name --workspace=apps/frontend

# Dépendance pour l'API
npm install package-name --workspace=apps/api

# Dépendance partagée
npm install package-name --workspace=packages/shared
```

### Configuration des variables d'environnement

#### Frontend (apps/frontend/.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=Portail Interne
```

#### API (apps/api/.env)

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/portal
JWT_SECRET=your-secret-key
```

## Débogage

### Logs colorés

Les logs sont colorés pour différencier les apps :
- **Cyan** : API
- **Magenta** : Frontend

### Vérification des types

```bash
# Vérification complète
npm run type-check

# Vérification individuelle
npm run type-check --workspace=apps/frontend
npm run type-check --workspace=apps/api
```

### Linting

```bash
# Linting du frontend
npm run lint

# Linting avec correction automatique
npm run lint:fix
```

## Déploiement

### Build de production

```bash
# Build complet
npm run build

# Build individuel
npm run build:api
npm run build:frontend
```

### Variables d'environnement de production

Créer les fichiers `.env.production` dans chaque app avec les bonnes valeurs.

## Maintenance

### Mise à jour des dépendances

```bash
# Mise à jour complète
npm update

# Mise à jour d'une app spécifique
npm update --workspace=apps/frontend
```

### Nettoyage

```bash
# Nettoyage complet
npm run clean

# Nettoyage individuel
npm run clean --workspace=apps/frontend
npm run clean --workspace=apps/api
```

## Conseils

1. **Utilisez les types partagés** pour maintenir la cohérence entre frontend et API
2. **Testez les deux apps** avant de commiter
3. **Vérifiez les types** avec `npm run type-check`
4. **Utilisez le linting** pour maintenir la qualité du code
5. **Documentez les nouvelles fonctionnalités** dans le README


