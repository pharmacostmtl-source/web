#!/usr/bin/env node
/**
 * ⚙️ Configuration des Variables d'Environnement - PharmaCost2.0
 * Ajoute les variables d'authentification nécessaires au fichier .env
 */

const fs = require('fs');
const path = require('path');

console.log('⚙️ CONFIGURATION DES VARIABLES D\'ENVIRONNEMENT\n');

const envPath = path.join(__dirname, '.env');

// Variables d'authentification à ajouter
const authVars = [
  '',
  '# Authentification (Développement uniquement - À supprimer en production)',
  'VITE_DEMO_EMAIL=admin@pharma.com',
  'VITE_DEMO_PASSWORD=admin123'
];

try {
  let envContent = '';
  
  // Lire le fichier .env existant
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
    console.log('✅ Fichier .env existant trouvé');
  } else {
    console.log('⚠️  Fichier .env non trouvé, création d\'un nouveau fichier');
  }
  
  // Vérifier si les variables d'authentification existent déjà
  const hasAuthVars = envContent.includes('VITE_DEMO_EMAIL') || envContent.includes('VITE_DEMO_PASSWORD');
  
  if (hasAuthVars) {
    console.log('✅ Variables d\'authentification déjà présentes');
  } else {
    // Ajouter les variables d'authentification
    envContent += authVars.join('\n');
    
    // Écrire le fichier .env mis à jour
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Variables d\'authentification ajoutées au fichier .env');
  }
  
  // Afficher le contenu du fichier .env
  console.log('\n📋 Contenu du fichier .env:');
  console.log('===============================================');
  const lines = envContent.split('\n');
  lines.forEach((line, index) => {
    if (line.trim()) {
      if (line.includes('VITE_DEMO_') || line.includes('PASSWORD') || line.includes('EMAIL')) {
        console.log(`🔐 ${line}`);
      } else if (line.startsWith('#')) {
        console.log(`💬 ${line}`);
      } else {
        console.log(`⚙️  ${line}`);
      }
    }
  });
  
  console.log('\n🎉 Configuration terminée avec succès !');
  console.log('\n🛡️ SÉCURITÉ:');
  console.log('   • Les identifiants sont maintenant dans des variables d\'environnement');
  console.log('   • Ne commitez jamais le fichier .env dans le contrôle de version');
  console.log('   • Supprimez ces variables en production');
  console.log('   • Implémentez un système d\'authentification réel');
  
} catch (error) {
  console.error('❌ Erreur lors de la configuration:', error.message);
  process.exit(1);
}
