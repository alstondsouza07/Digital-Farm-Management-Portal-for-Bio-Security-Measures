const express = require('express');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/stats', async (req, res) => {
  const userId = req.user.id;
  const [[livestock]] = await pool.execute('SELECT COALESCE(SUM(count),0) AS total FROM livestock_health WHERE user_id=?', [userId]);
  const [[visitors]] = await pool.execute('SELECT COUNT(*) AS total FROM visitor_log WHERE user_id=? AND entry_time >= DATE_SUB(NOW(), INTERVAL 7 DAY)', [userId]);
  const [[meds]] = await pool.execute('SELECT COUNT(*) AS total FROM antimicrobial_usage WHERE user_id=? AND date_administered >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)', [userId]);
  const [[sanitation]] = await pool.execute(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN compliance_status='compliant' THEN 1 ELSE 0 END) AS compliant
     FROM sanitation_records WHERE user_id=? AND date_cleaned >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
    [userId]
  );
  const [health] = await pool.execute('SELECT health_status AS label, SUM(count) AS value FROM livestock_health WHERE user_id=? GROUP BY health_status', [userId]);
  const [usage] = await pool.execute(
    `SELECT DATE_FORMAT(date_administered, '%Y-%m-%d') AS label, COUNT(*) AS value
     FROM antimicrobial_usage WHERE user_id=? AND date_administered >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
     GROUP BY date_administered ORDER BY date_administered`,
    [userId]
  );
  const [traffic] = await pool.execute(
    `SELECT DATE_FORMAT(DATE(entry_time), '%Y-%m-%d') AS label, COUNT(*) AS value
     FROM visitor_log WHERE user_id=? AND entry_time >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY DATE(entry_time) ORDER BY DATE(entry_time)`,
    [userId]
  );
  const [activity] = await pool.execute(
    `(SELECT 'Livestock' AS module, species AS title, health_status AS detail, created_at FROM livestock_health WHERE user_id=?)
     UNION ALL (SELECT 'Medicine', medicine_name, category, created_at FROM antimicrobial_usage WHERE user_id=?)
     UNION ALL (SELECT 'Visitor', visitor_name, purpose, created_at FROM visitor_log WHERE user_id=?)
     UNION ALL (SELECT 'Sanitation', area_cleaned, compliance_status, created_at FROM sanitation_records WHERE user_id=?)
     ORDER BY created_at DESC LIMIT 10`,
    [userId, userId, userId, userId]
  );

  res.json({
    kpis: {
      livestock: livestock.total,
      visitors: visitors.total,
      antimicrobials: meds.total,
      sanitation: sanitation.total ? Math.round((sanitation.compliant / sanitation.total) * 100) : 0
    },
    charts: { health, usage, traffic },
    activity
  });
});

module.exports = router;
