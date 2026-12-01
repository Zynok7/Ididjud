require('dotenv').config();
const express     = require('express');
const mongoose    = require('mongoose');
const rateLimit   = require('express-rate-limit');
const path        = require('path');
const trackRouter = require('./routes/track');
const apiRouter   = require('./routes/api');

const app  = express();
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('[db] MongoDB verbunden'))
  .catch(err => { console.error('[db] Fehler:', err); process.exit(1); });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('trust proxy', 1);
app.use('/api/', rateLimit({ windowMs: 60*1000, max: 30, standardHeaders: true, legacyHeaders: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/t', trackRouter);
app.use('/api', apiRouter);
app.listen(PORT, () => console.log(`[server] läuft auf Port ${PORT}`));
