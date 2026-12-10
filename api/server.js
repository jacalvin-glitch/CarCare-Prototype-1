require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { identity } = require('./middleware/identity');

const app = express();
const PORT = process.env.API_PORT || 3000;

// Fail loudly at boot if the Supabase config is missing, rather than
// returning confusing 500s on every request later.
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
    'Copy .env.example to api/.env and fill them in (see README).'
  );
}

app.use(cors({ origin: true, allowedHeaders: ['Content-Type', 'X-User-Id'] }));
app.use(express.json());

const supabase = createClient(SUPABASE_URL || '', SUPABASE_SERVICE_ROLE_KEY || '');

app.use((req, res, next) => {
  req.supabase = supabase;
  next();
});

// Resolves X-User-Id into req.identity for every route below.
app.use(identity);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    supabase_configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    signed_in_as: req.identity ? req.identity.user.display_name : null,
    role: req.identity ? req.identity.primaryRole : 'anonymous'
  });
});

app.use('/api/users', require('./routes/users'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/mileage', require('./routes/mileage'));
app.use('/api/service', require('./routes/service'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/shops', require('./routes/shops'));

// Both the root and the /api base are served, so either is useful to open in
// a browser. /api is the base path the frontend calls; without this it 404s,
// which looks broken to anyone who clicks it.
function apiIndex(req, res) {
  res.json({
    service: 'carcare-api',
    endpoints: [
      'GET  /api/health',
      'GET  /api/users',
      'GET  /api/users/me',
      'GET  /api/vehicles',
      'GET  /api/vehicles/:id',
      'POST /api/vehicles            (owner only)',
      'PATCH /api/vehicles/:id/archive (owner only)',
      'GET  /api/mileage',
      'POST /api/mileage             (signed in)',
      'GET  /api/service',
      'POST /api/service             (signed in)',
      'GET  /api/service/types/all',
      'GET  /api/maintenance',
      'GET  /api/shops',
      'GET  /api/shops/:id'
    ],
    note: 'Send X-User-Id with a demo user_id to see role-scoped data.'
  });
}

app.get('/', apiIndex);
app.get('/api', apiIndex);

app.use((req, res) => {
  res.status(404).json({ error: `No such route: ${req.method} ${req.path}` });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
  });
}
