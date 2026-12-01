const express  = require('express');
const router   = express.Router();
const shortid  = require('shortid');
const Link     = require('../models/Link');

router.post('/create', async (req, res) => {
  const { target } = req.body;
  if (!target || !target.startsWith('http')) return res.status(400).json({ error: 'Ungültige Ziel-URL' });
  const code = shortid.generate();
  const link = new Link({ code, target });
  try {
    await link.save();
    res.json({ code, logUrl: `${process.env.BASE_URL}/t/${code}`, dashboard: `${process.env.BASE_URL}/dashboard.html?code=${code}` });
  } catch (err) {
    console.error('[api/create]', err);
    res.status(500).json({ error: 'DB-Fehler' });
  }
});

router.get('/stats/:code', async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code }).lean();
    if (!link) return res.status(404).json({ error: 'Link nicht gefunden' });
    res.json({ code: link.code, target: link.target, hitCount: link.hits.length, createdAt: link.createdAt, hits: link.hits });
  } catch (err) {
    res.status(500).json({ error: 'DB-Fehler' });
  }
});

module.exports = router;
