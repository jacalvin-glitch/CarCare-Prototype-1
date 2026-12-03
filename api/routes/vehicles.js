const express = require('express');
const router = express.Router();

// GET /api/vehicles - List all vehicles
router.get('/', async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('Vehicle')
      .select(`
        *,
        Garage (
          garage_id,
          name,
          garage_kind
        )
      `)
      .is('archived_at', null)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
});

// GET /api/vehicles/:id - Get vehicle details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await req.supabase
      .from('Vehicle')
      .select(`
        *,
        Garage (
          garage_id,
          name,
          garage_kind
        )
      `)
      .eq('vehicle_id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      throw error;
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    res.status(500).json({ error: 'Failed to fetch vehicle' });
  }
});

// POST /api/vehicles - Create a new vehicle
router.post('/', async (req, res) => {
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
      estimated_daily_miles
    } = req.body;

    // Validation
    if (!garage_id || !display_label || !usage_type) {
      return res.status(400).json({
        error: 'Missing required fields: garage_id, display_label, usage_type'
      });
    }

    const { data, error } = await req.supabase
      .from('Vehicle')
      .insert([{
        garage_id,
        display_label,
        make: make || null,
        model: model || null,
        model_year: model_year || null,
        vin: vin || null,
        license_plate: license_plate || null,
        usage_type,
        estimated_daily_miles: estimated_daily_miles || null
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    console.error('Error creating vehicle:', error);
    res.status(500).json({ error: 'Failed to create vehicle' });
  }
});

module.exports = router;
