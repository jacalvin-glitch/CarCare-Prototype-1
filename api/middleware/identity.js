// Resolves the caller into a user plus their active garage memberships.
//
// The frontend sends the signed-in demo user's id in the X-User-Id header.
// This is a *simulated* login (the Level 3 spec calls for simulating one) -
// there is no password check. What is NOT simulated is the authorization:
// every list and write below is scoped server-side from these memberships,
// so editing the role in browser devtools changes nothing.
//
// No header, or an unknown id, means anonymous. Anonymous callers are allowed
// read-only access to the public demo data, because the assignment requires
// the deployed URL to be viewable without logging in.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function identity(req, res, next) {
  req.identity = null;

  const userId = req.header('x-user-id') || req.query.user_id || null;
  if (!userId || !UUID_RE.test(userId)) return next();

  try {
    const { data: user, error: userError } = await req.supabase
      .from('User')
      .select('user_id, display_name, email, time_zone')
      .eq('user_id', userId)
      .single();

    if (userError || !user) return next();

    const { data: memberships, error: memberError } = await req.supabase
      .from('GarageMembership')
      .select('membership_id, garage_id, role, Garage ( garage_id, name, garage_kind )')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (memberError) throw memberError;

    const rows = memberships || [];
    req.identity = {
      user,
      memberships: rows,
      garageIds: rows.map((r) => r.garage_id),
      roles: [...new Set(rows.map((r) => r.role))],
      isOwner: rows.some((r) => r.role === 'owner'),
      isEmployee: rows.some((r) => r.role === 'employee'),
      // Owner wins when a user holds both roles across different garages.
      primaryRole: rows.some((r) => r.role === 'owner') ? 'owner' : (rows.length ? 'employee' : 'none'),
      ownsGarage: (garageId) => rows.some((r) => r.garage_id === garageId && r.role === 'owner'),
      memberOfGarage: (garageId) => rows.some((r) => r.garage_id === garageId)
    };
  } catch (err) {
    console.error('identity middleware error:', err.message);
    // Fail closed: treat as anonymous rather than leaking scoped data.
  }

  return next();
}

// Gate for any write: a caller must be signed in.
function requireIdentity(req, res, next) {
  if (!req.identity) {
    return res.status(401).json({
      error: 'Sign in as a demo user to perform this action.',
      hint: 'Send the X-User-Id header with a valid user_id.'
    });
  }
  return next();
}

// Gate for owner-only writes (adding and archiving vehicles).
function requireOwner(req, res, next) {
  if (!req.identity) {
    return res.status(401).json({ error: 'Sign in as a demo user to perform this action.' });
  }
  if (!req.identity.isOwner) {
    return res.status(403).json({
      error: 'Employees cannot perform this action. Sign in as a garage owner.',
      your_role: req.identity.primaryRole
    });
  }
  return next();
}

// The vehicle ids the caller may see. null means "no restriction" (anonymous
// public demo view); an array - possibly empty - means restrict to these.
async function accessibleVehicleIds(req) {
  if (!req.identity) return null;
  if (req.identity.garageIds.length === 0) return [];

  const { data, error } = await req.supabase
    .from('Vehicle')
    .select('vehicle_id')
    .in('garage_id', req.identity.garageIds);

  if (error) throw error;
  return (data || []).map((v) => v.vehicle_id);
}

module.exports = { identity, requireIdentity, requireOwner, accessibleVehicleIds };
