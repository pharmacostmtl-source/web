# 🔐 Configuration de l'Authentification - PharmaCost2.0

## ⚠️ Sécurité

**IMPORTANT :** Les identifiants par défaut sont maintenant configurés via des variables d'environnement pour améliorer la sécurité.

## 🔧 Configuration des Variables d'Environnement

### Variables Requises

Ajoutez ces variables à votre fichier `.env` :

```env
# Authentification (Développement uniquement)
VITE_DEMO_EMAIL=admin@pharma.com
VITE_DEMO_PASSWORD=admin123
```

### Variables Optionnelles

```env
# Configuration de l'API
VITE_API_URL=http://localhost:3001/api
NODE_ENV=development
PORT=3001

# Base de données
DB_PATH=./server/pharma.db

# GitHub (pour le déploiement)
TOKEN_GITHUB=your_github_token_here

# Supabase (optionnel)
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## 🚀 Démarrage Rapide

1. **Copiez le fichier .env.example vers .env** (si disponible)
2. **Modifiez les variables d'environnement** selon vos besoins
3. **Démarrez l'application** avec `npm run dev`

## 🔒 Sécurité en Production

### ⚠️ Actions Requises Avant le Déploiement

1. **Supprimez les variables de démonstration** du fichier `.env`
2. **Implémentez un système d'authentification réel** (JWT, OAuth, etc.)
3. **Utilisez une base de données utilisateurs** sécurisée
4. **Activez HTTPS** pour toutes les communications
5. **Configurez des politiques de mots de passe** robustes

### 🔄 Migration vers un Système d'Authentification Réel

Pour remplacer le système de démonstration par une authentification réelle :

1. **Créez une table utilisateurs** dans votre base de données
2. **Implémentez le hachage des mots de passe** (bcrypt, argon2, etc.)
3. **Ajoutez la gestion des sessions** (JWT, cookies sécurisés)
4. **Configurez les rôles et permissions** utilisateurs
5. **Ajoutez la validation des entrées** côté serveur

## 📝 Exemple de Configuration Sécurisée

```typescript
// src/contexts/AuthContext.tsx
const login = async (email: string, password: string): Promise<boolean> => {
  try {
    // Appel à l'API backend pour l'authentification
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (response.ok) {
      const { user, token } = await response.json();
      localStorage.setItem('authToken', token);
      setUser(user);
      setIsAuthenticated(true);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erreur d\'authentification:', error);
    return false;
  }
};
```

## 🛡️ Bonnes Pratiques

- ✅ Utilisez des variables d'environnement pour les identifiants
- ✅ Ne commitez jamais le fichier `.env` dans le contrôle de version
- ✅ Utilisez des mots de passe forts et uniques
- ✅ Implémentez la validation côté serveur
- ✅ Activez l'authentification à deux facteurs (2FA)
- ✅ Surveillez les tentatives de connexion
- ✅ Implémentez la limitation du taux de connexion

## 📞 Support

Pour toute question sur la configuration de l'authentification, contactez l'équipe de développement.
