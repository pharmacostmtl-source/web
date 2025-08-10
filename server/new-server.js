import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialiser la base de données SQLite
const db = new Database('pharmacost2.db');

// Créer la table des médicaments
db.exec(`
  CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    generic_name TEXT,
    atc_code TEXT,
    manufacturing_country TEXT,
    status TEXT DEFAULT 'active',
    price REAL DEFAULT 0,
    stock INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Dédoublonner les enregistrements existants par 'name' (on conserve le plus ancien)
db.exec(`
  DELETE FROM medicines
  WHERE id NOT IN (
    SELECT MIN(id) FROM medicines GROUP BY name
  )
`);

// Ajouter une contrainte d'unicité sur 'name' pour éviter les doublons futurs
db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_medicines_name_unique ON medicines(name)`);

// Médicaments par défaut (ne seront insérés que si la table est vide)
const medicaments = [
  { name: 'AMOXICILLINE 500mg', generic_name: 'AMOXICILLINE', atc_code: 'J01CA04', manufacturing_country: 'France', status: 'active', price: 5.50, stock: 100 },
  { name: 'PARACETAMOL 500mg', generic_name: 'PARACETAMOL', atc_code: 'N02BE01', manufacturing_country: 'France', status: 'active', price: 3.20, stock: 150 },
  { name: 'FER FUMARATE 200mg', generic_name: 'FER FUMARATE', atc_code: 'B03AA02', manufacturing_country: 'France', status: 'active', price: 8.75, stock: 80 },
  { name: 'ACIDE FOLIQUE 5mg', generic_name: 'ACIDE FOLIQUE', atc_code: 'B03BB01', manufacturing_country: 'France', status: 'active', price: 12.30, stock: 60 },
  { name: 'ALBENDAZOLE 400mg', generic_name: 'ALBENDAZOLE', atc_code: 'P02CA03', manufacturing_country: 'France', status: 'active', price: 15.80, stock: 45 },
  { name: 'ASPIRINE 100mg', generic_name: 'ASPIRINE', atc_code: 'B01AC06', manufacturing_country: 'France', status: 'active', price: 2.10, stock: 200 },
  { name: 'ASPIRINE 500mg', generic_name: 'ASPIRINE', atc_code: 'B01AC06', manufacturing_country: 'France', status: 'active', price: 3.50, stock: 180 },
  { name: 'MEBENDAZOLE 100mg', generic_name: 'MEBENDAZOLE', atc_code: 'P02CA01', manufacturing_country: 'France', status: 'active', price: 7.25, stock: 90 },
  { name: 'MEBENDAZOLE 500mg', generic_name: 'MEBENDAZOLE', atc_code: 'P02CA01', manufacturing_country: 'France', status: 'active', price: 12.80, stock: 70 },
  { name: 'BUTYL SCOPOLAMINE 10mg', generic_name: 'BUTYL SCOPOLAMINE', atc_code: 'A03BB01', manufacturing_country: 'France', status: 'active', price: 9.45, stock: 55 },
  { name: 'COTRIMOXAZOLE 480mg', generic_name: 'COTRIMOXAZOLE', atc_code: 'J01EE01', manufacturing_country: 'France', status: 'active', price: 6.90, stock: 120 },
  { name: 'FUROSEMIDE 40mg', generic_name: 'FUROSEMIDE', atc_code: 'C03CA01', manufacturing_country: 'France', status: 'active', price: 4.20, stock: 85 }
];

// N'insérer que si la table est vide
const rowCount = db.prepare('SELECT COUNT(1) AS count FROM medicines').get();
if (rowCount.count === 0) {
  const insertMedicament = db.prepare('INSERT INTO medicines (name, generic_name, atc_code, manufacturing_country, status, price, stock) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertMany = db.transaction((rows) => {
    rows.forEach((med) => {
  insertMedicament.run(med.name, med.generic_name, med.atc_code, med.manufacturing_country, med.status, med.price, med.stock);
});
  });
  insertMany(medicaments);
  console.log(`💊 ${medicaments.length} médicaments ajoutés par défaut (seeding initial).`);
} else {
  console.log(`⏭️ Seeding ignoré: ${rowCount.count} médicaments déjà présents.`);
}

// Routes API
app.get('/api/medicines', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM medicines ORDER BY name');
    const medicines = stmt.all();
    res.json(medicines);
  } catch (error) {
    console.error('Erreur lors de la récupération des médicaments:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/medicines', (req, res) => {
  try {
    const { name, generic_name, atc_code, manufacturing_country, status, price, stock } = req.body;
    const stmt = db.prepare(`
      INSERT INTO medicines (name, generic_name, atc_code, manufacturing_country, status, price, stock)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name, generic_name, atc_code, manufacturing_country, status, price, stock);
    res.json({ id: result.lastInsertRowid, message: 'Médicament ajouté avec succès' });
  } catch (error) {
    console.error('Erreur lors de l\'ajout du médicament:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/medicines/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, generic_name, atc_code, manufacturing_country, status, price, stock } = req.body;
    const stmt = db.prepare(`
      UPDATE medicines 
      SET name = ?, generic_name = ?, atc_code = ?, manufacturing_country = ?, status = ?, price = ?, stock = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(name, generic_name, atc_code, manufacturing_country, status, price, stock, id);
    if (result.changes > 0) {
      res.json({ message: 'Médicament mis à jour avec succès' });
    } else {
      res.status(404).json({ error: 'Médicament non trouvé' });
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour du médicament:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/medicines/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM medicines WHERE id = ?');
    const result = stmt.run(id);
    if (result.changes > 0) {
      res.json({ message: 'Médicament supprimé avec succès' });
    } else {
      res.status(404).json({ error: 'Médicament non trouvé' });
    }
  } catch (error) {
    console.error('Erreur lors de la suppression du médicament:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route de test
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Serveur PharmaCost 2.0 fonctionne !',
    timestamp: new Date().toISOString(),
    database: 'SQLite',
    version: '2.0.0'
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur PharmaCost 2.0 démarré sur http://localhost:${PORT}`);
  console.log(`📊 Base de données SQLite: pharmacost2.db`);
  console.log(`🔗 API disponible sur http://localhost:${PORT}/api/medicines`);
});
// Routes pour les ingr�dients (excipients)
// Table des excipients
db.exec(`
  CREATE TABLE IF NOT EXISTS excipients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price_per_kg REAL DEFAULT 0,
    supplier TEXT,
    country TEXT,
    dosage REAL,
    unit TEXT DEFAULT 'mg',
    is_used INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_excipients_name_unique ON excipients(name)`);

// Table de liaison Médicament-Ingrédients (APIs et Excipients)
db.exec(`
  CREATE TABLE IF NOT EXISTS medicine_ingredients (
    medicine_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    ingredient_type TEXT NOT NULL CHECK (ingredient_type IN ('api', 'excipient')),
    dosage REAL DEFAULT 0,
    unit TEXT DEFAULT 'mg',
    PRIMARY KEY (medicine_id, ingredient_id, ingredient_type),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
  )
`);

// Seed excipients s'il n'y en a aucun
const existingExcipientCount = db.prepare('SELECT COUNT(1) AS count FROM excipients').get();
if (existingExcipientCount.count === 0) {
  const defaultExcipients = [
    'Aerosil 200',
    'Arbocel P290',
    'Aspartame',
    'Calcium Phosphate',
    'Citric Acid',
    'Corn Starch',
    'Croscarmellose Sodium',
    'Dextrose Anhydrous',
    'Ethanol 95% v/v (Kg)',
    'Lactose Monohydrate',
    'Magnesium Stearate',
    'MCC',
    'Mint',
    'PVP K30',
    'PVPP',
    'Red Dye',
    'Saccharose',
    'Sodium Carboxymethyl Cellulose',
    'Sodium Lauryl Sulfate',
    'Sodium Starch Glycolate',
    'Stearic Acid',
    'Talc',
    'Vanillin'
  ];
  const insertExcipient = db.prepare('INSERT INTO excipients (name, price_per_kg, supplier, country, unit, is_used) VALUES (?, 0, ?, ?, ?, ?)');
  const insertManyExc = db.transaction((rows) => {
    rows.forEach((name) => insertExcipient.run(name, '', '', 'mg', 0));
  });
  insertManyExc(defaultExcipients);
  console.log(`🧪 ${defaultExcipients.length} excipients ajoutés par défaut (seeding initial).`);
} else {
  console.log(`⏭️ Excipients: seeding ignoré (${existingExcipientCount.count} existants).`);
}

// Endpoints CRUD excipients
app.get('/api/excipients', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM excipients ORDER BY name');
    const rows = stmt.all();
    res.json(rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des excipients:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/excipients', (req, res) => {
  try {
    const { name, price_per_kg, supplier, country, dosage, unit, is_used } = req.body;
    const stmt = db.prepare('INSERT INTO excipients (name, price_per_kg, supplier, country, dosage, unit, is_used) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(name, price_per_kg ?? 0, supplier ?? '', country ?? '', dosage ?? null, unit ?? 'mg', is_used ? 1 : 0);
    res.json({ id: result.lastInsertRowid });
  } catch (error) {
    console.error('Erreur lors de la création de l\'excipient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Lier ingrédients (APIs et Excipients) à un médicament: liste et mise à jour
app.get('/api/medicines/:id/excipients', (req, res) => {
  try {
    const { id } = req.params;
    
    // Récupérer les APIs avec leur statut de sélection
    const apisStmt = db.prepare(`
      SELECT a.*, CASE WHEN mi.ingredient_id IS NULL THEN 0 ELSE 1 END AS is_used,
             mi.dosage AS selected_dosage, mi.unit AS selected_unit
      FROM apis a
      LEFT JOIN medicine_ingredients mi
        ON mi.ingredient_id = a.id AND mi.medicine_id = ? AND mi.ingredient_type = 'api'
      ORDER BY a.name
    `);
    
    // Récupérer les excipients avec leur statut de sélection
    const excipientsStmt = db.prepare(`
      SELECT e.*, CASE WHEN mi.ingredient_id IS NULL THEN 0 ELSE 1 END AS is_used,
             mi.dosage AS selected_dosage, mi.unit AS selected_unit
      FROM excipients e
      LEFT JOIN medicine_ingredients mi
        ON mi.ingredient_id = e.id AND mi.medicine_id = ? AND mi.ingredient_type = 'excipient'
      ORDER BY e.name
    `);
    
    const apis = apisStmt.all(id);
    const excipients = excipientsStmt.all(id);
    
    // Combiner les résultats avec un indicateur de type
    const result = [
      ...apis.map(api => ({ ...api, type: 'api' })),
      ...excipients.map(exc => ({ ...exc, type: 'excipient' }))
    ];
    
    res.json(result);
  } catch (error) {
    console.error('Erreur lors de la récupération des ingrédients du médicament:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/medicines/:id/excipients', (req, res) => {
  try {
    const { id } = req.params;
    const { items } = req.body;

    const deleteStmt = db.prepare('DELETE FROM medicine_ingredients WHERE medicine_id = ?');
    const insertStmt = db.prepare('INSERT INTO medicine_ingredients (medicine_id, ingredient_id, ingredient_type, dosage, unit) VALUES (?, ?, ?, ?, ?)');

    const tx = db.transaction(() => {
      deleteStmt.run(id);
      if (Array.isArray(items)) {
        items.forEach((it) => insertStmt.run(id, it.id, it.type || 'excipient', it.dosage ?? 0, it.unit || 'mg'));
      }
    });
    tx();
    res.json({ message: 'Ingrédients associés avec succès' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des ingrédients du médicament:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/excipients/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, price_per_kg, supplier, country, dosage, unit, is_used } = req.body;
    const stmt = db.prepare(`
      UPDATE excipients SET
        name = ?,
        price_per_kg = ?,
        supplier = ?,
        country = ?,
        dosage = ?,
        unit = ?,
        is_used = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(name, price_per_kg ?? 0, supplier ?? '', country ?? '', dosage ?? null, unit ?? 'mg', is_used ? 1 : 0, id);
    if (result.changes > 0) return res.json({ message: 'Excipient mis à jour' });
    return res.status(404).json({ error: 'Excipient non trouvé' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'excipient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/excipients/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM excipients WHERE id = ?');
    const result = stmt.run(id);
    if (result.changes > 0) return res.json({ message: 'Excipient supprimé' });
    return res.status(404).json({ error: 'Excipient non trouvé' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'excipient:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Table des APIs (ingrédients actifs)
db.exec(`
  CREATE TABLE IF NOT EXISTS apis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dosage REAL DEFAULT 0,
    unit TEXT DEFAULT 'mg',
    price_per_kg REAL DEFAULT 0,
    supplier TEXT,
    country TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_apis_name_unique ON apis(name)`);

// Seed APIs s'il n'y en a aucun
const existingApisCount = db.prepare('SELECT COUNT(1) AS count FROM apis').get();
if (existingApisCount.count === 0) {
  const defaultApis = [
    'Amoxiciline',
    'Paracetamol',
    'Fer Fumarate',
    'Acide Folique',
    'Albendazole',
    'Acide Acétylsalicylique',
    'Mebendazole',
    'Butyl Scopolamine',
    'Cotrimoxazole',
    'Furosemide'
  ];
  const insertApi = db.prepare('INSERT INTO apis (name, dosage, unit, price_per_kg, supplier, country) VALUES (?, 0, ?, 0, ?, ?)');
  const insertManyApis = db.transaction((rows) => {
    rows.forEach((name) => insertApi.run(name, 'mg', '', ''));
  });
  insertManyApis(defaultApis);
  console.log(`🧬 ${defaultApis.length} APIs ajoutées par défaut (seeding initial).`);
} else {
  console.log(`⏭️ APIs: seeding ignoré (${existingApisCount.count} existantes).`);
}

// Endpoints CRUD APIs
app.get('/api/apis', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM apis ORDER BY name').all();
    res.json(rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des APIs:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/apis', (req, res) => {
  try {
    const { name, dosage, unit, price_per_kg, supplier, country } = req.body;
    const stmt = db.prepare('INSERT INTO apis (name, dosage, unit, price_per_kg, supplier, country) VALUES (?, ?, ?, ?, ?, ?)');
    const result = stmt.run(name, dosage ?? 0, unit || 'mg', price_per_kg ?? 0, supplier ?? '', country ?? '');
    res.json({ id: result.lastInsertRowid });
  } catch (error) {
    console.error('Erreur lors de la création de l\'API:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/apis/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, dosage, unit, price_per_kg, supplier, country } = req.body;
    const stmt = db.prepare(`
      UPDATE apis SET
        name = ?, dosage = ?, unit = ?, price_per_kg = ?, supplier = ?, country = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(name, dosage ?? 0, unit || 'mg', price_per_kg ?? 0, supplier ?? '', country ?? '', id);
    if (result.changes > 0) return res.json({ message: 'API mise à jour' });
    return res.status(404).json({ error: 'API non trouvée' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'API:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/apis/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM apis WHERE id = ?').run(id);
    if (result.changes > 0) return res.json({ message: 'API supprimée' });
    return res.status(404).json({ error: 'API non trouvée' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'API:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Table des coûts indirects
db.exec(`
  CREATE TABLE IF NOT EXISTS indirect_costs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    value REAL DEFAULT 0,
    unit TEXT DEFAULT '€',
    description TEXT,
    category TEXT DEFAULT 'fixed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seeding coûts indirects si vide
const existingIndirectCount = db.prepare('SELECT COUNT(1) AS count FROM indirect_costs').get();
if (existingIndirectCount.count === 0) {
  const defaults = [
    { name: 'Marketing et Promotion', category: 'variable' },
    { name: 'Salaire', category: 'fixed' },
    { name: 'Loyer', category: 'fixed' },
    { name: 'Frais de conformité reglementaire et douane', category: 'regulatory' },
    { name: 'Energie', category: 'variable' },
    { name: 'Eau', category: 'variable' },
    { name: 'Infrastructure (dépréciation des machines)', category: 'fixed' },
    { name: 'Contrôle de qualité', category: 'quality' },
    { name: 'Transport et Assurance', category: 'variable' },
    { name: 'Frais d\'enrégistrement', category: 'regulatory' },
    { name: 'Frais des LC', category: 'regulatory' },
    { name: 'Charges d\'intérêts sur MC', category: 'variable' },
  ];
  const ins = db.prepare('INSERT INTO indirect_costs (name, value, unit, description, category) VALUES (?, 0, ?, ?, ?)');
  const tx = db.transaction((rows) => {
    rows.forEach((r) => ins.run(r.name, '€', '', r.category));
  });
  tx(defaults);
  console.log(`📦 ${defaults.length} charges indirectes ajoutées par défaut (seeding initial).`);
} else {
  console.log(`⏭️ Charges indirectes: seeding ignoré (${existingIndirectCount.count} existantes).`);
}

// Endpoints CRUD coûts indirects
app.get('/api/indirect-costs', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM indirect_costs ORDER BY name').all();
    res.json(rows);
  } catch (error) {
    console.error('Erreur lors de la récupération des coûts indirects:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/indirect-costs', (req, res) => {
  try {
    const { name, value, unit, description, category } = req.body;
    const stmt = db.prepare('INSERT INTO indirect_costs (name, value, unit, description, category) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(name, value ?? 0, unit || '€', description || '', category || 'fixed');
    res.json({ id: result.lastInsertRowid });
  } catch (error) {
    console.error('Erreur lors de la création du coût indirect:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/indirect-costs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, value, unit, description, category } = req.body;
    const stmt = db.prepare(`
      UPDATE indirect_costs SET
        name = ?, value = ?, unit = ?, description = ?, category = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(name, value ?? 0, unit || '€', description || '', category || 'fixed', id);
    if (result.changes > 0) return res.json({ message: 'Coût indirect mis à jour' });
    return res.status(404).json({ error: 'Coût indirect non trouvé' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du coût indirect:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/indirect-costs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM indirect_costs WHERE id = ?').run(id);
    if (result.changes > 0) return res.json({ message: 'Coût indirect supprimé' });
    return res.status(404).json({ error: 'Coût indirect non trouvé' });
  } catch (error) {
    console.error('Erreur lors de la suppression du coût indirect:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

