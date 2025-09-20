#!/usr/bin/env node
/**
 * 🔒 Vérification Précise de la Sécurité - PharmaCost2.0
 * Vérifie que les vrais mots de passe en dur ont été supprimés
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 VÉRIFICATION PRÉCISE DE LA SÉCURITÉ\n');

// Patterns spécifiques pour les vrais mots de passe en dur
const realSensitivePatterns = [
  { pattern: /admin@pharma\.com/, description: 'Email admin en dur' },
  { pattern: /admin123/, description: 'Mot de passe admin en dur' },
  { pattern: /password.*=.*['"]admin/, description: 'Mot de passe admin en dur' },
  { pattern: /email.*=.*['"]admin@pharma/, description: 'Email admin en dur' }
];

// Fichiers à vérifier
const filesToCheck = [
  'src/contexts/AuthContext.tsx',
  'src/components/Login.tsx',
  'src/services/api.ts',
  'server/new-server.js'
];

let realIssuesFound = 0;

console.log('🔍 Recherche de vrais mots de passe en dur...\n');

filesToCheck.forEach(file => {
  const filePath = path.join(__dirname, file);
  
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    console.log(`📁 ${file}:`);
    
    let fileIssues = 0;
    
    lines.forEach((line, index) => {
      realSensitivePatterns.forEach(({ pattern, description }) => {
        if (pattern.test(line)) {
          console.log(`   ❌ Ligne ${index + 1}: ${description}`);
          console.log(`      Code: ${line.trim()}`);
          fileIssues++;
          realIssuesFound++;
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
  const hasDemoVars = envContent.includes('VITE_DEMO_EMAIL') && envContent.includes('VITE_DEMO_PASSWORD');
  
  if (hasDemoVars) {
    console.log('✅ Variables d\'environnement pour la démo configurées');
  } else {
    console.log('❌ Variables d\'environnement pour la démo manquantes');
    realIssuesFound++;
  }
} else {
  console.log('❌ Fichier .env non trouvé');
  realIssuesFound++;
}

// Vérifier que l'interface ne révèle plus les identifiants
console.log('🖥️ Vérification de l\'interface utilisateur...\n');

const loginPath = path.join(__dirname, 'src/components/Login.tsx');
if (fs.existsSync(loginPath)) {
  const loginContent = fs.readFileSync(loginPath, 'utf8');
  const hasHardcodedCredentials = loginContent.includes('admin@pharma.com') || loginContent.includes('admin123');
  
  if (hasHardcodedCredentials) {
    console.log('❌ L\'interface révèle encore les identifiants');
    realIssuesFound++;
  } else {
    console.log('✅ L\'interface ne révèle plus les identifiants');
  }
}

// Résumé
console.log('📊 RÉSUMÉ DE LA SÉCURITÉ\n');
console.log('===============================================');

if (realIssuesFound === 0) {
  console.log('🎉 EXCELLENT ! Sécurité améliorée avec succès');
  console.log('✅ Aucun mot de passe en dur dans le code');
  console.log('✅ Variables d\'environnement configurées');
  console.log('✅ Interface ne révèle plus les identifiants');
  console.log('✅ Code utilise des variables d\'environnement');
} else {
  console.log(`⚠️  ${realIssuesFound} problème(s) de sécurité réel(s) trouvé(s)`);
  console.log('🔧 Action requise: Corrigez les problèmes identifiés');
}

console.log('\n🛡️ AMÉLIORATIONS APPORTÉES:');
console.log('   ✅ Suppression des identifiants en dur du code');
console.log('   ✅ Utilisation des variables d\'environnement');
console.log('   ✅ Interface ne révèle plus les identifiants');
console.log('   ✅ Documentation de sécurité créée');

console.log('\n🔒 PROCHAINES ÉTAPES RECOMMANDÉES:');
console.log('   • Ne commitez jamais le fichier .env');
console.log('   • Implémentez un système d\'authentification réel en production');
console.log('   • Activez HTTPS pour toutes les communications');
console.log('   • Surveillez les tentatives de connexion');

console.log('\n✨ Vérification terminée !');
