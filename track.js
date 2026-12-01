const express  = require('express');
const router   = express.Router();
const Link     = require('../models/Link');
const ua       = require('useragent');
const https    = require('https');

function geoLookup(ip) {
  return new Promise((resolve) => {
    const cleanIp = ip.replace('::ffff:', '');
    if (cleanIp === '127.0.0.1' || cleanIp.startsWith('192.168') || cleanIp.startsWith('10.')) {
      return resolve({ country: 'LOCAL', city: 'LOCAL', isp: 'LOCAL' });
    }
    https.get(`https://ip-api.com/json/${cleanIp}?fields=country,city,isp`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve({ country: '?', city: '?', isp: '?' }); }
      });
    }).on('error', () => resolve({ country: '?', city: '?', isp: '?' }));
  });
}

router.get('/:code', async (req, res) => {
  try {
    const link = await Link.findOne({ code: req.params.code });
    if (!link) return res.status(404).send('Not found');
    const rawIp  = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const agent  = ua.parse(req.headers['user-agent'] || '');
    const geo    = await geoLookup(rawIp);
    link.hits.push({
      ip: rawIp, country: geo.country || '?', city: geo.city || '?', isp: geo.isp || '?',
      userAgent: req.headers['user-agent'] || '?',
      browser: `${agent.family} ${agent.major}`,
      os: `${agent.os.family} ${agent.os.major}`,
      referrer: req.headers['referer'] || 'direct',
    });
    await link.save();
    res.redirect(link.target);
  } catch (err) {
    console.error('[track]', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
