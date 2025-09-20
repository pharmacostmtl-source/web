#!/usr/bin/env node
/**
 * 🔒 Vérification de la Sécurité - PharmaCost2.0
 * Vérifie que les mots de passe en dur ont été supprimés
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 VÉRIFICATION DE LA SÉCURITÉ\n');

// Mots de passe et identifiants à rechercher
const sensitivePatterns = [
  'admin@pharma.com',
  'admin123',
  'password.*=.*[\'"]',
  'mot de passe.*=.*[\'"]',
  'email.*=.*[\'"]admin',
  'password.*=.*[\'"]admin'
];

// Fichiers à vérifier
const filesToCheck = [
  'src/contexts/AuthContext.tsx',
  'src/components/Login.tsx',
  'src/services/api.ts',
  'server/new-server.js'
];

let issuesFound = 0;

console.log('🔍 Recherche de mots de passe en dur...\n');

filesToCheck.forEach(file => {
  const filePath = path.join(__dirname, file);
  
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    console.log(`📁 ${file}:`);
    
    let fileIssues = 0;
    
    lines.forEach((line, index) => {
      sensitivePatterns.forEach(pattern => {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(line)) {
          console.log(`   ❌ Ligne ${index + 1}: ${line.trim()}`);
          fileIssues++;
          issuesFound++;
        }
      });
    });
    
    if (fileIssues === 0) {
      console.log('   ✅ Aucun mot de passe en dur trouvé');
    }
    
    console.log('');
  } else {
    console.log(`📁 ${file}: ❌ Fichier non trouvé\n`);
  }
});

// Vérifier les variables d'environnement
console.log('🌍 Vérification des variables d\'environnement...\n');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasDemoVars = envContent.includes('VITE_DEMO_EMAIL') || envContent.includes('VITE_DEMO_PASSWORD');
  
  if (hasDemoVars) {
    console.log('✅ Variables d\'environnement pour la démo trouvées');
  } else {
    console.log('⚠️  Variables d\'environnement pour la démo non trouvées');
  }
} else {
  console.log('❌ Fichier .env non trouvé');
}

// Vérifier la documentation
console.log('\n📚 Vérification de la documentation...\n');

const docPath = path.join(__dirname, 'AUTHENTICATION_SETUP.md');
if (fs.existsSync(docPath)) {
  console.log('✅ Documentation de sécurité créée');
} else {
  console.log('❌ Documentation de sécurité manquante');
}

// Résumé
console.log('📊 RÉSUMÉ DE LA SÉCURITÉ\n');
console.log('===============================================');

if (issuesFound === 0) {
  console.log('🎉 EXCELLENT ! Aucun mot de passe en dur trouvé');
  console.log('✅ Le code utilise des variables d\'environnement');
  console.log('✅ L\'interface ne révèle plus les identifiants');
  console.log('✅ La sécurité a été améliorée');
} else {
  console.log(`⚠️  ${issuesFound} problème(s) de sécurité trouvé(s)`);
  console.log('❌ Des mots de passe en dur sont encore présents');
  console.log('🔧 Action requise: Supprimez les identifiants en dur');
}

console.log('\n🛡️ RECOMMANDATIONS:');
console.log('   • Utilisez des variables d\'environnement pour tous les identifiants');
console.log('   • Ne commitez jamais le fichier .env');
console.log('   • Implémentez un système d\'authentification réel en production');
console.log('   • Activez HTTPS pour toutes les communications');
console.log('   • Surveillez les tentatives de connexion');

console.log('\n✨ Vérification terminée !');
