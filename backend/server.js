const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 4000;

const AUTH_URL = 'http://4.224.186.213/evaluation-service/auth';
const EXTERNAL_URL = 'http://4.224.186.213/evaluation-service/notifications';
const LOGS_URL = 'http://4.224.186.213/evaluation-service/logs';

let cachedToken = ""; 

// CORS Configuration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
});

// Automatic Token Generator Function
async function getFreshToken() {
  try {
    const authPayload = {
      email: "garryvinu2006@gmail.com",
      name: "paskal garry vinu",
      rollNo: "12968",
      accessCode: "juFphv",
      clientID: "bce83f5e-f11d-4454-88e5-e20ade3fd5c3",
      clientSecret: "dCSjCyAyEJpHGfnq"
    };
    const res = await axios.post(AUTH_URL, authPayload, { timeout: 4000 });
    if (res.data && res.data.access_token) {
      cachedToken = res.data.access_token;
      console.log("[System Status]: Fresh authorization token generated successfully.");
      return cachedToken;
    }
  } catch (err) {
    console.error("[Auth Error]: Failed to generate auto-token:", err.message);
  }
  return cachedToken;
}

// Reusable Log Function
async function Log(stack, level, pkg, message) {
  try {
    if (!cachedToken) await getFreshToken();
    await axios.post(LOGS_URL, {
      stack: String(stack).toLowerCase(),
      level: String(level).toLowerCase(),
      package: String(pkg).toLowerCase(),
      message: String(message)
    }, {
      timeout: 3000,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cachedToken}`
      }
    });
    console.log(`[Remote Log]: ${level} -> ${message}`);
  } catch (err) {
    console.error('[Logging Failed]:', err.message);
  }
}

// Base importance scores
const BASE_SCORES = { Placement: 30, Result: 20, Event: 10 };

function parseDate(str) {
  if (!str) return null;
  try { return new Date(str.replace(' ', 'T')); } catch (e) { return null; }
}

function computeScore(item) {
  const type = item.notification_type || item.type || '';
  const base = BASE_SCORES[type] || 0;
  const created = parseDate(item.createdAt || item.created_at || item.timestamp);
  if (!created) return { score: base, created };

  const now = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;
  const ageDays = Math.floor((now - created) / msPerDay);
  const bonus = Math.max(0, 7 - ageDays) * 2;
  return { score: base + bonus, created };
}

// Main API Route
app.get('/api/notifications', async (req, res) => {
  const limit = Math.max(1, parseInt(req.query.limit || '10', 10));
  const page = Math.max(1, parseInt(req.query.page || '1', 10));
  const filterType = req.query.notification_type;

  try {
    if (!cachedToken) await getFreshToken();

    const response = await axios.get(EXTERNAL_URL, { 
      timeout: 5000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cachedToken}`
      }
    });
    
    let list = Array.isArray(response.data) ? response.data : (response.data.notifications || []);
  
    if (filterType) {
      list = list.filter(it => String(it.notification_type || it.type || '').toLowerCase() === filterType.toLowerCase());
    }

    const scored = list.map(it => {
      const { score, created } = computeScore(it);
      return Object.assign({}, it, { _score: score, _created: created });
    });

    scored.sort((a, b) => {
      if (b._score !== a._score) return b._score - a._score;
      const ta = a._created ? a._created.getTime() : 0;
      const tb = b._created ? b._created.getTime() : 0;
      return tb - ta;
    });

    const start = (page - 1) * limit;
    const pageItems = scored.slice(start, start + limit).map(({ _score, _created, ...rest }) => rest);

    await Log('backend', 'info', 'route', `Successfully compiled dashboard payload.`);
    res.json({ data: pageItems, meta: { total: scored.length, page, limit } });
  } catch (err) {
    // If token expired during runtime, force refresh for next request
    if (err.response && err.response.status === 401) cachedToken = "";
    
    await Log('backend', 'error', 'handler', `Fetch anomaly encountered.`);
    res.status(502).json({ error: 'Unable to sync database data stream.' });
  }
});

app.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}`);
  await getFreshToken();
});