const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function normalize(body) {
  return [
    body.farm_name || body.farmName || '',
    body.state || '',
    body.district || '',
    body.village || '',
    Number(body.farm_size_acres || body.farmSizeAcres || 0),
    JSON.stringify(body.primary_crops || body.primaryCrops || []),
    JSON.stringify(body.livestock_types || body.livestockTypes || []),
    Number(body.num_workers || body.numWorkers || 0),
    body.registration_number || body.registrationNumber || '',
    body.contact || ''
  ];
}

router.get('/', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM farm_profiles WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);
  res.json({ profile: rows[0] || null });
});

router.post('/', async (req, res) => {
  if (!req.body.farm_name && !req.body.farmName) return res.status(400).json({ message: 'Farm name is required' });
  const values = normalize(req.body);
  const [result] = await pool.execute(
    `INSERT INTO farm_profiles
    (user_id, farm_name, state, district, village, farm_size_acres, primary_crops, livestock_types, num_workers, registration_number, contact)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, ...values]
  );
  res.status(201).json({ id: result.insertId });
});

router.put('/', async (req, res) => {
  const values = normalize(req.body);
  const [existing] = await pool.execute('SELECT id FROM farm_profiles WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);
  if (!existing[0]) {
    req.method = 'POST';
    return router.handle(req, res);
  }
  await pool.execute(
    `UPDATE farm_profiles SET farm_name=?, state=?, district=?, village=?, farm_size_acres=?, primary_crops=?,
    livestock_types=?, num_workers=?, registration_number=?, contact=? WHERE id=? AND user_id=?`,
    [...values, existing[0].id, req.user.id]
  );
  res.json({ message: 'Farm profile saved' });
});

module.exports = router;
