const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
const categories = new Set(['antibiotic', 'antifungal', 'antiparasitic', 'vaccine', 'other']);

router.get('/', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM antimicrobial_usage WHERE user_id=? ORDER BY date_administered DESC, id DESC', [req.user.id]);
  const [warnings] = await pool.execute(
    `SELECT medicine_name, COUNT(*) AS total FROM antimicrobial_usage
     WHERE user_id=? AND date_administered >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
     GROUP BY medicine_name HAVING total > 3`,
    [req.user.id]
  );
  res.json({ records: rows, highUsage: warnings });
});

router.post('/', async (req, res) => {
  const b = req.body;
  if (!b.date_administered || !b.medicine_name || !categories.has(b.category)) return res.status(400).json({ message: 'Date, medicine and category are required' });
  const [result] = await pool.execute(
    `INSERT INTO antimicrobial_usage
    (user_id, date_administered, medicine_name, category, dosage, unit, species_treated, num_animals_treated, administered_by, purpose, withdrawal_period_days, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, b.date_administered, b.medicine_name, b.category, Number(b.dosage || 0), b.unit || '', b.species_treated || '', Number(b.num_animals_treated || 0), b.administered_by || '', b.purpose || '', Number(b.withdrawal_period_days || 0), b.notes || '']
  );
  res.status(201).json({ id: result.insertId });
});

router.put('/:id', async (req, res) => {
  const b = req.body;
  await pool.execute(
    `UPDATE antimicrobial_usage SET date_administered=?, medicine_name=?, category=?, dosage=?, unit=?, species_treated=?,
    num_animals_treated=?, administered_by=?, purpose=?, withdrawal_period_days=?, notes=? WHERE id=? AND user_id=?`,
    [b.date_administered, b.medicine_name, b.category, Number(b.dosage || 0), b.unit || '', b.species_treated || '', Number(b.num_animals_treated || 0), b.administered_by || '', b.purpose || '', Number(b.withdrawal_period_days || 0), b.notes || '', req.params.id, req.user.id]
  );
  res.json({ message: 'Antimicrobial record saved' });
});

router.delete('/:id', async (req, res) => {
  await pool.execute('DELETE FROM antimicrobial_usage WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Antimicrobial record deleted' });
});

module.exports = router;
