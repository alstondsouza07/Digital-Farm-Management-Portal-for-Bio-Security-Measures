const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
const statuses = new Set(['healthy', 'sick', 'quarantined', 'under_treatment']);

router.get('/', async (req, res) => {
  const { species = '', status = '', from = '1900-01-01', to = '2999-12-31' } = req.query;
  const [rows] = await pool.execute(
    `SELECT * FROM livestock_health
     WHERE user_id=? AND species LIKE ? AND (?='' OR health_status=?) AND date_checked BETWEEN ? AND ?
     ORDER BY date_checked DESC, id DESC`,
    [req.user.id, `%${species}%`, status, status, from, to]
  );
  res.json({ records: rows });
});

router.post('/', async (req, res) => {
  const b = req.body;
  if (!b.species || !statuses.has(b.health_status)) return res.status(400).json({ message: 'Species and health status are required' });
  const animalId = b.animal_id || `AN-${Date.now().toString().slice(-8)}`;
  const [result] = await pool.execute(
    `INSERT INTO livestock_health (user_id, animal_id, species, breed, count, health_status, symptoms, vet_notes, date_checked)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, animalId, b.species, b.breed || '', Number(b.count || 0), b.health_status, b.symptoms || '', b.vet_notes || '', b.date_checked]
  );
  res.status(201).json({ id: result.insertId, animal_id: animalId });
});

router.put('/:id', async (req, res) => {
  const b = req.body;
  await pool.execute(
    `UPDATE livestock_health SET animal_id=?, species=?, breed=?, count=?, health_status=?, symptoms=?, vet_notes=?, date_checked=?
     WHERE id=? AND user_id=?`,
    [b.animal_id, b.species, b.breed || '', Number(b.count || 0), b.health_status, b.symptoms || '', b.vet_notes || '', b.date_checked, req.params.id, req.user.id]
  );
  res.json({ message: 'Livestock record saved' });
});

router.delete('/:id', async (req, res) => {
  await pool.execute('DELETE FROM livestock_health WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Livestock record deleted' });
});

module.exports = router;
