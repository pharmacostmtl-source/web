const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET tous les APIs
router.get('/', (req, res) => {
  db.all("SELECT * FROM apis ORDER BY name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST nouvel API
router.post('/', (req, res) => {
  const { name, pricePerKg, supplier, country } = req.body;

  db.run(
    "INSERT INTO apis (name, pricePerKg, supplier, country) VALUES (?, ?, ?, ?)",
    [name, pricePerKg || 0, supplier || '', country || ''],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'API créé avec succès' });
    }
  );
});

// PUT modifier un API
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, pricePerKg, supplier, country } = req.body;

  db.run(
    "UPDATE apis SET name = ?, pricePerKg = ?, supplier = ?, country = ? WHERE id = ?",
    [name, pricePerKg, supplier, country, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'API modifié avec succès' });
    }
  );
});

// DELETE supprimer un API
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM apis WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'API supprimé avec succès' });
  });
});

module.exports = router;