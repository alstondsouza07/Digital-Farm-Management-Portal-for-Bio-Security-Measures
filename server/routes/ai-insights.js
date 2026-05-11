const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const pool = require('../db/connection');
const { requireAuth } = require('../middleware/auth');
const { aiInsightLimiter } = require('../middleware/rateLimit');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || 'missing-key' });

router.use(requireAuth);

async function collectFarmData(userId) {
  const [[user]] = await pool.execute('SELECT farm_name FROM users WHERE id=?', [userId]);
  const [[profile]] = await pool.execute('SELECT * FROM farm_profiles WHERE user_id=? ORDER BY id DESC LIMIT 1', [userId]);
  const [livestock] = await pool.execute('SELECT * FROM livestock_health WHERE user_id=? ORDER BY date_checked DESC LIMIT 100', [userId]);
  const [antimicrobial] = await pool.execute('SELECT * FROM antimicrobial_usage WHERE user_id=? AND date_administered >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) ORDER BY date_administered DESC', [userId]);
  const [visitors] = await pool.execute('SELECT * FROM visitor_log WHERE user_id=? AND entry_time >= DATE_SUB(NOW(), INTERVAL 7 DAY) ORDER BY entry_time DESC', [userId]);
  const [sanitation] = await pool.execute('SELECT * FROM sanitation_records WHERE user_id=? AND date_cleaned >= DATE_SUB(CURDATE(), INTERVAL 14 DAY) ORDER BY date_cleaned DESC', [userId]);
  return { user, profile, livestock, antimicrobial, visitors, sanitation };
}

function detectRisk(text) {
  const lower = String(text || '').toLowerCase();
  if (lower.includes('high risk') || lower.includes('risk level: high')) return 'high';
  if (lower.includes('medium risk') || lower.includes('risk level: medium')) return 'medium';
  if (lower.includes('low risk') || lower.includes('risk level: low')) return 'low';
  return 'unknown';
}

router.get('/', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM ai_insights WHERE user_id=? ORDER BY created_at DESC LIMIT 25', [req.user.id]);
  res.json({ insights: rows });
});

router.post('/', aiInsightLimiter, async (req, res) => {
  const insightType = req.body.insightType || req.body.insight_type;
  if (!insightType) return res.status(400).json({ message: 'Insight type is required' });

  const data = await collectFarmData(req.user.id);
  const farmName = data.profile?.farm_name || data.user?.farm_name || 'Farm';
  const userPrompt = `Farm: ${farmName}, Location: ${data.profile?.district || 'Unknown'}, ${data.profile?.state || 'Unknown'}.
Livestock Records: ${JSON.stringify(data.livestock)}.
Antimicrobial Logs (last 30 days): ${JSON.stringify(data.antimicrobial)}.
Visitor Logs (last 7 days): ${JSON.stringify(data.visitors)}.
Sanitation Records (last 14 days): ${JSON.stringify(data.sanitation)}.
Please analyze: ${insightType}`;

  try {
    const completion = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1100,
      system: 'You are an expert agricultural biosecurity advisor in India. Analyze the farm data provided and give practical, actionable insights. Be concise, specific, and use simple language a farmer can understand. Structure your response with: Summary, Key Findings (bullet points), Risk Level, and Recommendations.',
      messages: [{ role: 'user', content: userPrompt }]
    });
    const aiResponse = completion.content?.map((part) => part.text || '').join('\n').trim() || 'No insight returned.';
    const riskLevel = detectRisk(aiResponse);
    const [result] = await pool.execute(
      'INSERT INTO ai_insights (user_id, insight_type, prompt_used, ai_response, risk_level) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, insightType, userPrompt, aiResponse, riskLevel]
    );
    res.json({ insight: { id: result.insertId, insight_type: insightType, ai_response: aiResponse, risk_level: riskLevel, created_at: new Date() } });
  } catch (error) {
    res.status(502).json({ message: 'Claude API request failed. Check ANTHROPIC_API_KEY and network access.' });
  }
});

module.exports = router;
