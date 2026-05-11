const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/farm-profile', require('./routes/farm'));
app.use('/api/livestock', require('./routes/livestock'));
app.use('/api/antimicrobial', require('./routes/antimicrobial'));
app.use('/api/visitors', require('./routes/visitors'));
app.use('/api/sanitation', require('./routes/sanitation'));
app.use('/api/ai-insights', require('./routes/ai-insights'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'pages', 'index.html')));
app.get('/:page', (req, res, next) => {
  const page = req.params.page;
  if (!/^[a-z0-9-]+\.html$/i.test(page)) return next();
  res.sendFile(path.join(__dirname, '..', 'public', 'pages', page));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

app.listen(port, () => {
  console.log(`FarmSecure running at http://localhost:${port}`);
});
