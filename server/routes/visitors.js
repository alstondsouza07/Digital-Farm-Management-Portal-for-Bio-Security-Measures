const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
const purposes = new Set(['delivery', 'inspection', 'veterinary', 'worker', 'official', 'other']);

router.get('/', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM visitor_log WHERE user_id=? ORDER BY entry_time DESC, id DESC', [req.user.id]);
  res.json({ records: rows });
});

router.post('/', async (req, res) => {
  const b = req.body;
  if (!b.visitor_name || !purposes.has(b.purpose) || !b.entry_time) return res.status(400).json({ message: 'Visitor name, purpose and entry time are required' });
  const [result] = await pool.execute(
    `INSERT INTO visitor_log (user_id, visitor_name, contact, purpose, vehicle_number, entry_point, entry_time, exit_time, sanitation_done, remarks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, b.visitor_name, b.contact || '', b.purpose, b.vehicle_number || '', b.entry_point || '', b.entry_time, b.exit_time || null, Boolean(b.sanitation_done), b.remarks || '']
  );
  res.status(201).json({ id: result.insertId });
});

router.put('/:id', async (req, res) => {
  const b = req.body;
  await pool.execute(
    `UPDATE visitor_log SET visitor_name=?, contact=?, purpose=?, vehicle_number=?, entry_point=?, entry_time=?, exit_time=?, sanitation_done=?, remarks=?
     WHERE id=? AND user_id=?`,
    [b.visitor_name, b.contact || '', b.purpose, b.vehicle_number || '', b.entry_point || '', b.entry_time, b.exit_time || null, Boolean(b.sanitation_done), b.remarks || '', req.params.id, req.user.id]
  );
  res.json({ message: 'Visitor entry saved' });
});

router.delete('/:id', async (req, res) => {
  await pool.execute('DELETE FROM visitor_log WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Visitor entry deleted' });
});

module.exports = router;
