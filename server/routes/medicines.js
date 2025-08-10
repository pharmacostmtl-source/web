const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET tous les médicaments avec leurs APIs et excipients
router.get('/', (req, res) => {
  const query = `
    SELECT 
      m.*,
      GROUP_CONCAT(DISTINCT
        json_object(
          'id', a.id,
          'name', a.name,
          'dosage', ma.dosage,
          'unit', ma.unit,
          'pricePerKg', a.pricePerKg,
          'supplier', a.supplier,
          'country', a.country,
          'type', 'api'
        )
      ) as apis_json,
      GROUP_CONCAT(DISTINCT
        json_object(
          'id', e.id,
          'name', e.name,
          'dosage', me.dosage,
          'unit', me.unit,
          'pricePerKg', e.pricePerKg,
          'supplier', e.supplier,
          'country', e.country,
          'isUsed', me.isUsed,
          'type', 'excipient'
        )
      ) as excipients_json
    FROM medicines m
    LEFT JOIN medicine_apis ma ON m.id = ma.medicineId
    LEFT JOIN apis a ON ma.apiId = a.id
    LEFT JOIN medicine_excipients me ON m.id = me.medicineId
    LEFT JOIN excipients e ON me.excipientId = e.id
    GROUP BY m.id
    ORDER BY m.createdAt DESC
  `;

  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const medicines = rows.map(row => ({
      ...row,
      apis: row.apis_json ? 
        row.apis_json.split(',').map(api => JSON.parse(api)) : [],
      excipients: row.excipients_json ? 
        row.excipients_json.split(',').map(exc => JSON.parse(exc)) : []
    }));

    res.json(medicines);
  });
});

// POST nouveau médicament
router.post('/', (req, res) => {
  const { name, genericName, dosage, unit, atcCode, manufacturingCountry, status, apis, excipients } = req.body;

  db.run(
    "INSERT INTO medicines (name, genericName, dosage, unit, atcCode, manufacturingCountry, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, genericName, dosage || 0, unit || 'mg', atcCode || '', manufacturingCountry || 'France', status || 'development'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      const medicineId = this.lastID;

      // Ajouter les APIs
      if (apis && apis.length > 0) {
        const apiStmt = db.prepare("INSERT INTO medicine_apis (medicineId, apiId, dosage, unit) VALUES (?, ?, ?, ?)");
        apis.forEach(api => {
          apiStmt.run([medicineId, api.id, api.dosage, api.unit]);
        });
        apiStmt.finalize();
      }

      // Ajouter les excipients
      if (excipients && excipients.length > 0) {
        const excStmt = db.prepare("INSERT INTO medicine_excipients (medicineId, excipientId, dosage, unit, isUsed) VALUES (?, ?, ?, ?, ?)");
        excipients.forEach(exc => {
          excStmt.run([medicineId, exc.id, exc.dosage || 0, exc.unit || 'mg', exc.isUsed || 0]);
        });
        excStmt.finalize();
      }

      res.json({ id: medicineId, message: 'Médicament créé avec succès' });
    }
  );
});

// PUT modifier un médicament
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, genericName, dosage, unit, atcCode, manufacturingCountry, status, apis, excipients } = req.body;

  db.run(
    "UPDATE medicines SET name = ?, genericName = ?, dosage = ?, unit = ?, atcCode = ?, manufacturingCountry = ?, status = ? WHERE id = ?",
    [name, genericName, dosage, unit, atcCode, manufacturingCountry, status, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      // Supprimer les anciennes associations
      db.run("DELETE FROM medicine_apis WHERE medicineId = ?", [id]);
      db.run("DELETE FROM medicine_excipients WHERE medicineId = ?", [id]);

      // Ajouter les nouvelles associations
      if (apis && apis.length > 0) {
        const apiStmt = db.prepare("INSERT INTO medicine_apis (medicineId, apiId, dosage, unit) VALUES (?, ?, ?, ?)");
        apis.forEach(api => {
          apiStmt.run([id, api.id, api.dosage, api.unit]);
        });
        apiStmt.finalize();
      }

      if (excipients && excipients.length > 0) {
        const excStmt = db.prepare("INSERT INTO medicine_excipients (medicineId, excipientId, dosage, unit, isUsed) VALUES (?, ?, ?, ?, ?)");
        excipients.forEach(exc => {
          excStmt.run([id, exc.id, exc.dosage || 0, exc.unit || 'mg', exc.isUsed || 0]);
        });
        excStmt.finalize();
      }

      res.json({ message: 'Médicament modifié avec succès' });
    }
  );
});

// DELETE supprimer un médicament
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM medicines WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Médicament supprimé avec succès' });
  });
});

module.exports = router;