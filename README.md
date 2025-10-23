# Portail Interne - Monorepo

Ce projet est un monorepo contenant le frontend Next.js et l'API Express du portail interne.

## Structure du projet

```
internal-portal-monorepo/
├── apps/
│   ├── frontend/          # Application Next.js
│   └── api/               # API Express
├── packages/
│   └── shared/            # Code partagé entre frontend et API
│       ├── src/
│       │   ├── types/     # Types TypeScript partagés
│       │   ├── utils/     # Utilitaires partagés
│       │   └── config/    # Configuration partagée
│       └── package.json
├── package.json           # Configuration du workspace
└── tsconfig.json         # Configuration TypeScript racine
```

## Scripts disponibles

### Scripts du workspace (racine)

```bash
# Développement - Lance les deux apps en parallèle
npm run dev

# Développement - Lance seulement l'API
npm run dev:api

# Développement - Lance seulement le frontend
npm run dev:frontend

# Build - Compile les deux apps
npm run build

# Build - Compile seulement l'API
npm run build:api

# Build - Compile seulement le frontend
npm run build:frontend

# Production - Lance les deux apps
npm start

# Linting
npm run lint

# Vérification des types
npm run type-check

# Nettoyage
npm run clean

# Installation de toutes les dépendances
npm run install:all
```

### Scripts individuels

Chaque app peut être gérée individuellement :

```bash
# Dans apps/frontend/
npm run dev
npm run build
npm run start
npm run lint

# Dans apps/api/
npm run dev
npm run build
npm run start
```

## Configuration partagée

### Types partagés

Les types sont définis dans `packages/shared/src/types/` et peuvent être importés dans les deux apps :

```typescript
import { User, Project, Asset } from '@shared/types';
```

### Utilitaires partagés

Les utilitaires sont dans `packages/shared/src/utils/` :

```typescript
import { formatDate, formatCurrency, isValidEmail } from '@shared/utils';
```

### Configuration partagée

Les constantes et configurations sont dans `packages/shared/src/config/` :

```typescript
import { STATUS, PRIORITY, ERROR_CODES } from '@shared/config';
```

## Développement

### Prérequis

- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

```bash
# Installation de toutes les dépendances
npm run install:all
```

### Développement local

```bash
# Lance les deux apps en mode développement
npm run dev
```

- Frontend : http://localhost:3000
- API : http://localhost:3001 (ou port configuré)

### Build et déploiement

```bash
# Build de production
npm run build

# Lancement en production
npm start
```

### Déploiement Upsun

Le projet est configuré pour être déployé sur Upsun avec deux applications :

- **Frontend** : Route principale (`https://votre-domaine.com/`)
- **API** : Sous-domaine API (`https://api.votre-domaine.com/`)

```bash
# Déploiement complet
npm run deploy

# Déploiement d'une app spécifique
npm run deploy:api
npm run deploy:frontend

# Vérification du statut
npm run upsun:status

# Consultation des logs
npm run upsun:logs
```

Voir [UPSUN_DEPLOYMENT.md](./UPSUN_DEPLOYMENT.md) pour plus de détails.

## Architecture

### Frontend (Next.js)

- **Framework** : Next.js 15 avec App Router
- **UI** : shadcn/ui + Tailwind CSS
- **Authentification** : Azure AD avec middleware
- **API** : Appels vers l'API Express via `fetchAPI`

### API (Express)

- **Framework** : Express.js avec TypeScript
- **Base de données** : MongoDB avec Mongoose
- **Authentification** : JWT + Azure AD
- **Modules** : Architecture modulaire avec routes, models, etc.

### Package partagé

- **Types** : Types TypeScript communs
- **Utils** : Fonctions utilitaires (formatage, validation, etc.)
- **Config** : Constantes et configuration partagée

## Conventions

### Nommage

- **Fichiers** : kebab-case (`user-info-card.tsx`)
- **Composants** : PascalCase (`UserInfoCard`)
- **Fonctions** : camelCase (`getUserInfo`)
- **Hooks** : camelCase avec préfixe `use` (`useAuth`)

### Imports

- Utiliser les alias `@/*` pour le code local
- Utiliser `@shared/*` pour le code partagé
- Éviter les imports relatifs complexes

### Structure des composants

```typescript
// Import des types partagés
import { User, Project } from '@shared/types';

// Import des utilitaires partagés
import { formatDate, formatCurrency } from '@shared/utils';

// Import des composants locaux
import { Button } from '@/components/ui/button';
```

## Déploiement

### Variables d'environnement

Créer les fichiers `.env` nécessaires dans chaque app :

- `apps/frontend/.env.local`
- `apps/api/.env`

### Build de production

```bash
# Build complet
npm run build

# Ou build individuel
npm run build:api
npm run build:frontend
```

## Maintenance

### Mise à jour des dépendances

```bash
# Mise à jour dans le workspace
npm update

# Mise à jour dans une app spécifique
npm update --workspace=apps/frontend
npm update --workspace=apps/api
```

### Ajout de nouvelles dépendances

```bash
# Dépendance pour le frontend
npm install package-name --workspace=apps/frontend

# Dépendance pour l'API
npm install package-name --workspace=apps/api

# Dépendance partagée
npm install package-name --workspace=packages/shared
```

## Support

Pour toute question ou problème, consulter la documentation de chaque app ou contacter l'équipe de développement.
