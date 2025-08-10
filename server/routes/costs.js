const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET tous les coûts
router.get('/', (req, res) => {
  db.all("SELECT * FROM costs ORDER BY category, name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST nouveau coût
router.post('/', (req, res) => {
  const { category, name, value, unit, description } = req.body;

  db.run(
    "INSERT INTO costs (category, name, value, unit, description) VALUES (?, ?, ?, ?, ?)",
    [category, name, value, unit, description],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Coût créé avec succès' });
    }
  );
});

// PUT modifier un coût
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { category, name, value, unit, description } = req.body;

  db.run(
    "UPDATE costs SET category = ?, name = ?, value = ?, unit = ?, description = ? WHERE id = ?",
    [category, name, value, unit, description, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Coût modifié avec succès' });
    }
  );
});

// DELETE supprimer un coût
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM costs WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Coût supprimé avec succès' });
  });
});

module.exports = router;