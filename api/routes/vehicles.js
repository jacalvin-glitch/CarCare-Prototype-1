const express = require('express');
const router = express.Router();
const { requireOwner } = require('../middleware/identity');

const VEHICLE_SELECT = `
  *,
  Garage (
    garage_id,
    name,
    garage_kind
  )
`;

// GET /api/vehicles - list vehicles, scoped to the caller's garages.
// Anonymous callers get the public demo view (all non-archived vehicles),
// because the deployed URL has to be viewable without signing in.
router.get('/', async (req, res) => {
  try {
    const includeArchived = req.query.include_archived === 'true';

    let query = req.supabase
      .from('Vehicle')
      .select(VEHICLE_SELECT)
      .order('created_at', { ascending: false });

    if (!includeArchived) {
      query = query.is('archived_at', null);
    }

    // Role/state filtering happens here, server-side.
    if (req.identity) {
      if (req.identity.garageIds.length === 0) {
        return res.json([]);
      }
      query = query.in('garage_id', req.identity.garageIds);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

// GET /api/vehicles/:id - vehicle detail, with its latest odometer reading.
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await req.supabase
      .from('Vehicle')
      .select(VEHICLE_SELECT)
      .eq('vehicle_id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      throw error;
    }

    // A signed-in user may only open a vehicle in one of their own garages.
    if (req.identity && !req.identity.memberOfGarage(data.garage_id)) {
      return res.status(403).json({ error: 'This vehicle belongs to another garage.' });
    }

    // Latest odometer reading, so the UI can show current mileage.
    const { data: mileage } = await req.supabase
      .from('MileageEntry')
      .select('odometer_miles, observed_at')
      .eq('vehicle_id', id)
      .order('observed_at', { ascending: false })
      .limit(1);

    res.json({
      ...data,
      current_mileage: mileage && mileage.length ? mileage[0].odometer_miles : null,
      current_mileage_observed_at: mileage && mileage.length ? mileage[0].observed_at : null
    });
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle' });
  }
});

// POST /api/vehicles - owners only.
router.post('/', requireOwner, async (req, res) => {
  try {
    const {
      garage_id,
      display_label,
      make,
      model,
      model_year,
      vin,
      license_plate,
      usage_type,
      estimated_daily_miles,
      current_mileage
    } = req.body;

    // Level 3 made year / make / model / current mileage required.
    const missing = [];
    if (!garage_id) missing.push('garage_id');
    if (!display_label) missing.push('display_label');
    if (!usage_type) missing.push('usage_type');
    if (!make) missing.push('make');
    if (!model) missing.push('model');
    if (!model_year) missing.push('model_year');
    if (current_mileage === undefined || current_mileage === null || current_mileage === '') {
      missing.push('current_mileage');
    }
    if (missing.length) {
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
    }

    // You can only add a vehicle to a garage you own.
    if (!req.identity.ownsGarage(garage_id)) {
      return res.status(403).json({ error: 'You do not own that garage.' });
    }

    const { data, error } = await req.supabase
      .from('Vehicle')
      .insert([{
        garage_id,
        display_label,
        make,
        model,
        model_year,
        vin: vin || null,
        license_plate: license_plate || null,
        usage_type,
        estimated_daily_miles: estimated_daily_miles || null
      }])
      .select()
      .single();

    if (error) throw error;

    // Seed the odometer with an opening reading so maintenance maths works.
    const { error: mileageError } = await req.supabase
      .from('MileageEntry')
      .insert([{
        vehicle_id: data.vehicle_id,
        entered_by: req.identity.user.user_id,
        odometer_miles: Number(current_mileage),
        observed_at: new Date().toISOString(),
        entry_source: req.identity.primaryRole === 'employee' ? 'employee' : 'owner',
        comment: 'Opening odometer reading at vehicle registration'
      }]);

    if (mileageError) {
      console.error('Vehicle created but opening mileage failed:', mileageError.message);
      return res.status(201).json({
        ...data,
        warning: 'Vehicle saved, but the opening odometer reading could not be recorded.'
      });
    }

    res.status(201).json({ ...data, current_mileage: Number(current_mileage) });
  } catch (error) {
    console.error('Error creating vehicle:', error);
    res.status(500).json({ error: 'Failed to create vehicle' });
  }
});

// PATCH /api/vehicles/:id/archive - owners only. Archive rather than delete,
// so the vehicle's service history survives.
router.patch('/:id/archive', requireOwner, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: vehicle, error: lookupError } = await req.supabase
      .from('Vehicle')
      .select('vehicle_id, garage_id, archived_at')
      .eq('vehicle_id', id)
      .single();

    if (lookupError || !vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    if (!req.identity.ownsGarage(vehicle.garage_id)) {
      return res.status(403).json({ error: 'You do not own that garage.' });
    }

    const unarchive = req.body && req.body.unarchive === true;

    const { data, error } = await req.supabase
      .from('Vehicle')
      .update({ archived_at: unarchive ? null : new Date().toISOString() })
      .eq('vehicle_id', id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error archiving vehicle:', error);
    res.status(500).json({ error: 'Failed to archive vehicle' });
  }
});

module.exports = router;
