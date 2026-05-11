const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
const methods = new Set(['manual', 'pressure_wash', 'chemical_spray', 'fumigation', 'other']);
const statuses = new Set(['compliant', 'non_compliant', 'partial']);

router.get('/', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM sanitation_records WHERE user_id=? ORDER BY date_cleaned DESC, id DESC', [req.user.id]);
  res.json({ records: rows });
});

router.post('/', async (req, res) => {
  const b = req.body;
  if (!b.date_cleaned || !b.area_cleaned || !methods.has(b.cleaning_method) || !statuses.has(b.compliance_status)) return res.status(400).json({ message: 'Date, area, method and compliance status are required' });
  const [result] = await pool.execute(
    `INSERT INTO sanitation_records
    (user_id, date_cleaned, area_cleaned, cleaning_method, disinfectant_used, disinfectant_concentration, performed_by, duration_minutes, compliance_status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, b.date_cleaned, b.area_cleaned, b.cleaning_method, b.disinfectant_used || '', b.disinfectant_concentration || '', b.performed_by || '', Number(b.duration_minutes || 0), b.compliance_status, b.notes || '']
  );
  res.status(201).json({ id: result.insertId });
});

router.put('/:id', async (req, res) => {
  const b = req.body;
  await pool.execute(
    `UPDATE sanitation_records SET date_cleaned=?, area_cleaned=?, cleaning_method=?, disinfectant_used=?,
    disinfectant_concentration=?, performed_by=?, duration_minutes=?, compliance_status=?, notes=? WHERE id=? AND user_id=?`,
    [b.date_cleaned, b.area_cleaned, b.cleaning_method, b.disinfectant_used || '', b.disinfectant_concentration || '', b.performed_by || '', Number(b.duration_minutes || 0), b.compliance_status, b.notes || '', req.params.id, req.user.id]
  );
  res.json({ message: 'Sanitation record saved' });
});

router.delete('/:id', async (req, res) => {
  await pool.execute('DELETE FROM sanitation_records WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Sanitation record deleted' });
});

module.exports = router;
