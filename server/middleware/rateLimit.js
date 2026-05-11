const rateLimit = require('express-rate-limit');

const aiInsightLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => String(req.user.id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'AI insight limit reached. Please try again later.' }
});

module.exports = { aiInsightLimiter };
