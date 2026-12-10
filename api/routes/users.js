const express = require('express');
const router = express.Router();

// GET /api/users - demo users available for the simulated login screen.
// Public on purpose: the login page needs to list the accounts to pick from.
// Returns no credentials, because there are none - this is a simulated login.
router.get('/', async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('User')
      .select(`
        user_id,
        display_name,
        email,
        GarageMembership (
          role,
          is_active,
          Garage ( garage_id, name, garage_kind )
        )
      `)
      .order('display_name');

    if (error) throw error;

    const users = (data || []).map((u) => {
      const active = (u.GarageMembership || []).filter((m) => m.is_active);
      return {
        user_id: u.user_id,
        display_name: u.display_name,
        email: u.email,
        role: active.some((m) => m.role === 'owner') ? 'owner'
            : (active.length ? 'employee' : 'none'),
        garages: active.map((m) => ({
          garage_id: m.Garage?.garage_id,
          name: m.Garage?.name,
          garage_kind: m.Garage?.garage_kind,
          role: m.role
        }))
      };
    });

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/users/me - who the caller is, as the server sees them.
// The frontend uses this to decide which controls to render.
router.get('/me', async (req, res) => {
  if (!req.identity) {
    return res.json({ signed_in: false, role: 'anonymous', garages: [] });
  }
  res.json({
    signed_in: true,
    user: req.identity.user,
    role: req.identity.primaryRole,
    garages: req.identity.memberships.map((m) => ({
      garage_id: m.garage_id,
      name: m.Garage?.name,
      garage_kind: m.Garage?.garage_kind,
      role: m.role
    }))
  });
});

module.exports = router;
