#!/usr/bin/env node
/**
 * 🧪 Script de Test Complet - PharmaCost2.0
 * Teste toutes les fonctionnalités du système de gestion des coûts pharmaceutiques
 */

const http = require('http');

const BASE_URL = 'http://localhost:3001/api';
const FRONTEND_URL = 'http://localhost:5173';

// Couleurs pour les logs
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Fonction pour faire des requêtes HTTP
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const jsonBody = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: jsonBody });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Fonction de test
async function runTest(testName, testFunction) {
  try {
    console.log(`${colors.blue}🧪 Test: ${testName}${colors.reset}`);
    const result = await testFunction();
    if (result.success) {
      console.log(`${colors.green}✅ ${testName} - SUCCÈS${colors.reset}`);
      if (result.details) {
        console.log(`   ${colors.yellow}${result.details}${colors.reset}`);
      }
    } else {
      console.log(`${colors.red}❌ ${testName} - ÉCHEC${colors.reset}`);
      if (result.error) {
        console.log(`   ${colors.red}Erreur: ${result.error}${colors.reset}`);
      }
    }
    return result.success;
  } catch (error) {
    console.log(`${colors.red}❌ ${testName} - ERREUR${colors.reset}`);
    console.log(`   ${colors.red}${error.message}${colors.reset}`);
    return false;
  }
}

// Tests individuels
async function testServerHealth() {
  const response = await makeRequest('GET', '/test');
  return {
    success: response.status === 200,
    details: `Serveur répond: ${response.data.message}`
  };
}

async function testMedicinesAPI() {
  const response = await makeRequest('GET', '/medicines');
  const medicines = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(medicines),
    details: `${medicines.length} médicaments trouvés`,
    data: medicines
  };
}

async function testCreateMedicine() {
  const newMedicine = {
    name: 'TEST MEDICINE 100mg',
    generic_name: 'TEST GENERIC',
    atc_code: 'TEST01',
    manufacturing_country: 'Test',
    status: 'active',
    price: 10.50,
    stock: 100
  };

  const response = await makeRequest('POST', '/medicines', newMedicine);
  
  return {
    success: response.status === 200 && response.data.id,
    details: `Médicament créé avec ID: ${response.data.id}`,
    data: response.data
  };
}

async function testAPIsAPI() {
  const response = await makeRequest('GET', '/apis');
  const apis = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(apis),
    details: `${apis.length} APIs trouvées`,
    data: apis
  };
}

async function testExcipientsAPI() {
  const response = await makeRequest('GET', '/excipients');
  const excipients = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(excipients),
    details: `${excipients.length} excipients trouvés`,
    data: excipients
  };
}

async function testIndirectCostsAPI() {
  const response = await makeRequest('GET', '/indirect-costs');
  const costs = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(costs),
    details: `${costs.length} coûts indirects trouvés`,
    data: costs
  };
}

async function testDirectCostsAPI() {
  const response = await makeRequest('GET', '/direct-costs');
  const costs = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(costs),
    details: `${costs.length} coûts directs trouvés`,
    data: costs
  };
}

async function testDosagesAPI() {
  const response = await makeRequest('GET', '/dosages');
  const dosages = response.data;
  
  return {
    success: response.status === 200 && Array.isArray(dosages),
    details: `${dosages.length} dosages trouvés`,
    data: dosages
  };
}

async function testCreateDosage() {
  // Récupérer un médicament existant
  const medicinesResponse = await makeRequest('GET', '/medicines');
  const medicines = medicinesResponse.data;
  
  if (medicines.length === 0) {
    return { success: false, error: 'Aucun médicament disponible pour créer un dosage' };
  }

  const medicine = medicines[0];
  
  // Récupérer des APIs et excipients
  const apisResponse = await makeRequest('GET', '/apis');
  const excipientsResponse = await makeRequest('GET', '/excipients');
  
  const apis = apisResponse.data.slice(0, 2); // Prendre 2 APIs
  const excipients = excipientsResponse.data.slice(0, 3); // Prendre 3 excipients
  
  const dosageData = {
    medicineId: medicine.id,
    medicineName: medicine.name,
    batchSize: 1000,
    apis: apis.map(api => ({
      id: api.id,
      dosage: 500,
      unit: 'mg'
    })),
    excipients: excipients.map(exc => ({
      id: exc.id,
      dosage: 100,
      unit: 'mg'
    }))
  };

  const response = await makeRequest('POST', '/dosages', dosageData);
  
  return {
    success: response.status === 200 && response.data.id,
    details: `Dosage créé avec ID: ${response.data.id}, Coût total: ${response.data.totalCost}€`,
    data: response.data
  };
}

async function testFrontendAccess() {
  return new Promise((resolve) => {
    const req = http.request('http://localhost:5173', (res) => {
      resolve({
        success: res.statusCode === 200,
        details: `Frontend accessible sur le port ${res.statusCode === 200 ? '5173' : 'inaccessible'}`
      });
    });
    
    req.on('error', () => {
      resolve({
        success: false,
        error: 'Frontend non accessible'
      });
    });
    
    req.end();
  });
}

// Fonction principale
async function runAllTests() {
  console.log(`${colors.bold}${colors.blue}🚀 DÉMARRAGE DES TESTS PHARMACOST2.0${colors.reset}`);
  console.log(`${colors.blue}===============================================${colors.reset}\n`);

  const tests = [
    { name: 'Santé du serveur', test: testServerHealth },
    { name: 'API Médicaments', test: testMedicinesAPI },
    { name: 'Création de médicament', test: testCreateMedicine },
    { name: 'API APIs (Principes actifs)', test: testAPIsAPI },
    { name: 'API Excipients', test: testExcipientsAPI },
    { name: 'API Coûts indirects', test: testIndirectCostsAPI },
    { name: 'API Coûts directs', test: testDirectCostsAPI },
    { name: 'API Dosages', test: testDosagesAPI },
    { name: 'Création de dosage', test: testCreateDosage },
    { name: 'Accès Frontend', test: testFrontendAccess }
  ];

  let passedTests = 0;
  let totalTests = tests.length;

  for (const test of tests) {
    const success = await runTest(test.name, test.test);
    if (success) passedTests++;
    console.log(''); // Ligne vide entre les tests
  }

  // Résumé
  console.log(`${colors.blue}===============================================${colors.reset}`);
  console.log(`${colors.bold}📊 RÉSUMÉ DES TESTS${colors.reset}`);
  console.log(`${colors.green}✅ Tests réussis: ${passedTests}/${totalTests}${colors.reset}`);
  
  if (passedTests === totalTests) {
    console.log(`${colors.green}🎉 TOUS LES TESTS SONT PASSÉS !${colors.reset}`);
    console.log(`${colors.green}🚀 Le système PharmaCost2.0 fonctionne parfaitement !${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️  ${totalTests - passedTests} test(s) ont échoué${colors.reset}`);
  }

  console.log(`\n${colors.blue}🌐 URLs d'accès:${colors.reset}`);
  console.log(`${colors.yellow}   Frontend: http://localhost:5173${colors.reset}`);
  console.log(`${colors.yellow}   API Backend: http://localhost:3001/api${colors.reset}`);
  console.log(`${colors.yellow}   Test API: http://localhost:3001/api/test${colors.reset}`);
}

// Démarrer les tests
runAllTests().catch(console.error);
