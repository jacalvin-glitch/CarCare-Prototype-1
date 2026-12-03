const express = require('express');
const router = express.Router();

// GET /api/mileage - List recent mileage entries
router.get('/', async (req, res) => {
  try {
    const { vehicle_id, limit = 20 } = req.query;

    let query = req.supabase
      .from('MileageEntry')
      .select(`
        *,
        Vehicle (
          vehicle_id,
          display_label,
          make,
          model
        ),
        User (
          user_id,
          display_name,
          email
        )
      `)
      .order('observed_at', { ascending: false })
      .limit(limit);

    if (vehicle_id) {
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

// POST /api/mileage - Create a new mileage entry
router.post('/', async (req, res) => {
  try {
    const {
      vehicle_id,
      entered_by,
      odometer_miles,
      observed_at,
      entry_source,
      comment
    } = req.body;

    // Validation
    if (!vehicle_id || !entered_by || !odometer_miles || !observed_at || !entry_source) {
      return res.status(400).json({
        error: 'Missing required fields: vehicle_id, entered_by, odometer_miles, observed_at, entry_source'
      });
    }

    if (odometer_miles < 0) {
      return res.status(400).json({ error: 'Odometer miles cannot be negative' });
    }

    const { data, error } = await req.supabase
      .from('MileageEntry')
      .insert([{
        vehicle_id,
        entered_by,
        odometer_miles,
        observed_at,
        entry_source,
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
