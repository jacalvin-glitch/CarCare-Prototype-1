const express = require('express');
const router = express.Router();
const { requireIdentity, accessibleVehicleIds } = require('../middleware/identity');

// GET /api/mileage - odometer entries, scoped to the caller's vehicles.
router.get('/', async (req, res) => {
  try {
    const { vehicle_id } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 200);

    let query = req.supabase
      .from('MileageEntry')
      .select(`
        *,
        Vehicle ( vehicle_id, display_label, make, model, garage_id ),
        User ( user_id, display_name, email )
      `)
      .order('observed_at', { ascending: false })
      .limit(limit);

    const allowed = await accessibleVehicleIds(req);
    if (allowed !== null) {
      if (allowed.length === 0) return res.json([]);
      query = query.in('vehicle_id', allowed);
    }

    if (vehicle_id) {
      if (allowed !== null && !allowed.includes(vehicle_id)) {
        return res.status(403).json({ error: 'That vehicle belongs to another garage.' });
      }
      query = query.eq('vehicle_id', vehicle_id);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching mileage entries:', error);
    res.status(500).json({ error: 'Failed to fetch mileage entries' });
  }
});

// POST /api/mileage - owners and employees may both log mileage.
router.post('/', requireIdentity, async (req, res) => {
  try {
    const { vehicle_id, odometer_miles, observed_at, comment } = req.body;

    const missing = [];
    if (!vehicle_id) missing.push('vehicle_id');
    if (odometer_miles === undefined || odometer_miles === null || odometer_miles === '') {
      missing.push('odometer_miles');
    }
    if (missing.length) {
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
    }
    if (Number(odometer_miles) < 0) {
      return res.status(400).json({ error: 'Odometer miles cannot be negative' });
    }

    const allowed = await accessibleVehicleIds(req);
    if (allowed !== null && !allowed.includes(vehicle_id)) {
      return res.status(403).json({ error: 'That vehicle belongs to another garage.' });
    }

    // Reject a reading that goes backwards - odometers do not run in reverse.
    const { data: latest } = await req.supabase
      .from('MileageEntry')
      .select('odometer_miles, observed_at')
      .eq('vehicle_id', vehicle_id)
      .order('observed_at', { ascending: false })
      .limit(1);

    if (latest && latest.length && Number(odometer_miles) < latest[0].odometer_miles) {
      return res.status(400).json({
        error: `Reading is lower than the last recorded odometer (${latest[0].odometer_miles.toLocaleString()} miles). Log a correction instead.`
      });
    }

    const { data, error } = await req.supabase
      .from('MileageEntry')
      .insert([{
        vehicle_id,
        entered_by: req.identity.user.user_id,
        odometer_miles: Number(odometer_miles),
        observed_at: observed_at ? new Date(observed_at).toISOString() : new Date().toISOString(),
        // entry_source reflects the caller's actual role, from the server.
        entry_source: req.identity.primaryRole === 'employee' ? 'employee' : 'owner',
        comment: comment || null
      }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    console.error('Error creating mileage entry:', error);
    res.status(500).json({ error: 'Failed to create mileage entry' });
  }
});

module.exports = router;
