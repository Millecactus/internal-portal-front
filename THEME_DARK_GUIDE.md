# Guide du Thème Sombre - Partie Admin

## 🎨 Implémentation du Thème Sombre

Le thème sombre a été implémenté pour toute la partie admin de l'application avec les fonctionnalités suivantes :

### ✨ Fonctionnalités

1. **Thème sombre par défaut** : La partie admin utilise automatiquement le thème sombre
2. **Bouton de basculement** : Un bouton avec icônes soleil/lune en bas de la sidebar admin
3. **Trois modes disponibles** :
   - 🌞 **Clair** : Thème clair classique
   - 🌙 **Sombre** : Thème sombre élégant
   - 💻 **Système** : Suit les préférences système de l'utilisateur

### 🛠️ Composants créés

#### `components/theme-provider.tsx`
- Provider React pour gérer l'état du thème
- Persistance dans le localStorage
- Support du thème système
- Gestion automatique des classes CSS

#### `components/theme-toggle.tsx`
- Bouton de basculement avec dropdown
- Icônes animées (soleil/lune)
- Interface utilisateur intuitive

### 📁 Structure des fichiers

```
components/
├── theme-provider.tsx     # Provider du thème
├── theme-toggle.tsx       # Bouton de basculement
└── admin-sidebar.tsx      # Sidebar modifiée avec le bouton

app/
├── layout.tsx             # Layout principal avec ThemeProvider
└── admin/
    └── layout.tsx         # Layout admin avec thème sombre par défaut
```

### 🎯 Utilisation

1. **Navigation** : Allez sur `/admin`
2. **Basculement** : Cliquez sur le bouton soleil/lune en bas de la sidebar
3. **Choix** : Sélectionnez le mode souhaité dans le dropdown

### 🔧 Variables CSS

Le thème utilise les variables CSS définies dans `app/globals.css` :

```css
:root {
  /* Thème clair */
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  /* ... autres variables */
}

.dark {
  /* Thème sombre */
  --background: 0 0% 3.9%;
  --foreground: 0 0% 98%;
  /* ... autres variables */
}
```

### 🚀 Avantages

- **Performance** : Pas de rechargement de page lors du changement de thème
- **Persistance** : Le choix de l'utilisateur est sauvegardé
- **Accessibilité** : Respect des préférences système
- **UX** : Interface intuitive et moderne
- **Responsive** : Fonctionne sur tous les écrans

### 🔄 État par défaut

- **Partie admin** : Thème sombre par défaut
- **Autres parties** : Thème système par défaut
- **Stockage** : Clé `admin-theme` dans localStorage

### 🎨 Personnalisation

Pour modifier les couleurs du thème, éditez les variables CSS dans `app/globals.css` dans les sections `:root` et `.dark`.
