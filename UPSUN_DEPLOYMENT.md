# Déploiement Upsun - Monorepo

Ce document explique comment déployer le monorepo Portail Interne sur Upsun.

## Configuration

Le projet est configuré pour déployer deux applications sur un seul projet Upsun :

- **API** : Application Express (Node.js) - Route: `https://api.{domain}/`
- **Frontend** : Application Next.js - Route: `https://{domain}/`

## Structure des routes

```
https://votre-domaine.com/          → Frontend (Next.js)
https://api.votre-domaine.com/     → API (Express)
```

## Scripts de déploiement

### Déploiement complet
```bash
npm run deploy
```

### Déploiement d'une application spécifique
```bash
# Déployer seulement l'API
npm run deploy:api

# Déployer seulement le frontend
npm run deploy:frontend
```

### Vérification du statut
```bash
npm run upsun:status
```

### Consultation des logs
```bash
npm run upsun:logs
```

## Variables d'environnement

Configurez les variables d'environnement directement dans l'interface Upsun :

### Variables communes
- `NODE_ENV` : `production`
- `APP_NAME` : `Portail Interne`

### Variables API
- `MONGODB_URI` : URI de connexion MongoDB
- `JWT_SECRET` : Secret JWT
- `AZURE_CLIENT_ID` : ID client Azure AD
- `AZURE_CLIENT_SECRET` : Secret client Azure AD
- `AZURE_TENANT_ID` : ID tenant Azure AD
- `AWS_ACCESS_KEY_ID` : Clé d'accès AWS
- `AWS_SECRET_ACCESS_KEY` : Secret d'accès AWS
- `AWS_REGION` : Région AWS
- `AWS_S3_BUCKET` : Nom du bucket S3

### Variables Frontend
- `NEXT_PUBLIC_API_URL` : URL de l'API (ex: `https://api.votre-domaine.com`)
- `NEXT_PUBLIC_APP_NAME` : Nom de l'application

## Déploiement initial

1. **Installer Upsun CLI** (si pas déjà fait) :
   ```bash
   curl -fsS https://upsun.io/installer | php
   ```

2. **Se connecter à Upsun** :
   ```bash
   upsun auth:login
   ```

3. **Créer le projet** :
   ```bash
   upsun project:create
   ```

4. **Configurer les variables d'environnement** dans l'interface Upsun

5. **Déployer** :
   ```bash
   npm run deploy
   ```

## Configuration des domaines

Dans l'interface Upsun, configurez :
- **Domaine principal** : `votre-domaine.com` → Frontend
- **Sous-domaine API** : `api.votre-domaine.com` → API

## Monitoring

- **Logs** : `npm run upsun:logs`
- **Statut** : `npm run upsun:status`
- **Métriques** : Interface Upsun

## Avantages de cette configuration

✅ **Un seul projet Upsun** pour gérer les deux applications  
✅ **Routes automatiques** : API sur `/api` et Frontend sur `/`  
✅ **Variables d'environnement centralisées**  
✅ **Déploiement simplifié** avec un seul `upsun deploy`  
✅ **Monitoring unifié** des deux applications  

## Dépannage

### Problème de build
```bash
# Vérifier les logs de build
upsun logs --app=api
upsun logs --app=frontend
```

### Problème de déploiement
```bash
# Redémarrer une application
upsun restart --app=api
upsun restart --app=frontend
```

### Vérifier la configuration
```bash
# Afficher la configuration actuelle
upsun config:show
```


