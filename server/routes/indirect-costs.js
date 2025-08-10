const express = require('express');
const { db } = require('../database');
const router = express.Router();

// GET toutes les charges indirectes
router.get('/', (req, res) => {
  db.all("SELECT * FROM indirect_costs ORDER BY name", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST nouvelle charge indirecte
router.post('/', (req, res) => {
  const { name, value, unit, description, category } = req.body;

  db.run(
    "INSERT INTO indirect_costs (name, value, unit, description, category) VALUES (?, ?, ?, ?, ?)",
    [name, value || 0, unit || 'EUR', description || '', category || 'variable'],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Charge indirecte créée avec succès' });
    }
  );
});

// PUT modifier une charge indirecte
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, value, unit, description, category } = req.body;

  db.run(
    "UPDATE indirect_costs SET name = ?, value = ?, unit = ?, description = ?, category = ? WHERE id = ?",
    [name, value, unit, description, category, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Charge indirecte modifiée avec succès' });
    }
  );
});

// DELETE supprimer une charge indirecte
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM indirect_costs WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Charge indirecte supprimée avec succès' });
  });
});

module.exports = router;