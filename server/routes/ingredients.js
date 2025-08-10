const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET tous les ingrédients
router.get('/', (req, res) => {
  db.all("SELECT * FROM ingredients ORDER BY name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST nouvel ingrédient
router.post('/', (req, res) => {
  const { name, dosage, unit, pricePerKg, supplier, country } = req.body;

  db.run(
    "INSERT INTO ingredients (name, dosage, unit, pricePerKg, supplier, country) VALUES (?, ?, ?, ?, ?, ?)",
    [name, dosage, unit, pricePerKg, supplier, country],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Ingrédient créé avec succès' });
    }
  );
});

// PUT modifier un ingrédient
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, dosage, unit, pricePerKg, supplier, country } = req.body;

  db.run(
    "UPDATE ingredients SET name = ?, dosage = ?, unit = ?, pricePerKg = ?, supplier = ?, country = ? WHERE id = ?",
    [name, dosage, unit, pricePerKg, supplier, country, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Ingrédient modifié avec succès' });
    }
  );
});

// DELETE supprimer un ingrédient
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM ingredients WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Ingrédient supprimé avec succès' });
  });
});

module.exports = router;