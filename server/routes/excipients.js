const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET tous les excipients
router.get('/', (req, res) => {
  db.all("SELECT * FROM excipients ORDER BY name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST nouvel excipient
router.post('/', (req, res) => {
  const { name, pricePerKg, supplier, country } = req.body;

  db.run(
    "INSERT INTO excipients (name, pricePerKg, supplier, country) VALUES (?, ?, ?, ?)",
    [name, pricePerKg || 0, supplier || '', country || ''],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Excipient créé avec succès' });
    }
  );
});

// PUT modifier un excipient
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, pricePerKg, supplier, country } = req.body;

  db.run(
    "UPDATE excipients SET name = ?, pricePerKg = ?, supplier = ?, country = ? WHERE id = ?",
    [name, pricePerKg, supplier, country, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Excipient modifié avec succès' });
    }
  );
});

// DELETE supprimer un excipient
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM excipients WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Excipient supprimé avec succès' });
  });
});

module.exports = router;