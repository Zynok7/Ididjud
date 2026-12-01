# TrackR — Self-hosted IP Logger

Grabify-ähnlicher IP-Logger. Selbst gehostet, Node.js + MongoDB.

## Stack
- Node.js + Express
- MongoDB (Mongoose)
- Vanilla HTML/CSS Frontend
- GeoIP via ip-api.com (kostenlos, kein Key nötig)

## Setup

```bash
git clone https://github.com/DEIN-USER/trackr.git
cd trackr
npm install
cp .env.example .env
# .env anpassen: MONGO_URI + BASE_URL setzen
npm start
```

## .env

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/iplogger
BASE_URL=https://deinedomain.com
```

## Deployment (VPS + PM2)

```bash
npm install -g pm2
pm2 start server.js --name trackr
pm2 save
```

Nginx als Reverse-Proxy auf Port 3000, SSL via certbot.

## Routen

| Route | Beschreibung |
|---|---|
| `GET /` | Hauptseite — Link erstellen |
| `GET /dashboard.html?code=XYZ` | Dashboard |
| `POST /api/create` | Neuen Logger-Link erstellen |
| `GET /api/stats/:code` | Hits abrufen |
| `GET /t/:code` | Tracking-Hit + Redirect |

## Was geloggt wird
- IP-Adresse, Land, Stadt, ISP
- Browser + OS (User-Agent)
- Referrer, Timestamp
