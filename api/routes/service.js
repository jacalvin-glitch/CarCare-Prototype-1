const express = require('express');
const router = express.Router();
const { requireIdentity, accessibleVehicleIds } = require('../middleware/identity');

// GET /api/service - service records, scoped to the caller's vehicles.
router.get('/', async (req, res) => {
  try {
    const { vehicle_id } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 200);

    let query = req.supabase
      .from('ServiceRecord')
      .select(`
        *,
        Vehicle ( vehicle_id, display_label, make, model, garage_id ),
        Shop ( shop_id, name, address, locality ),
        User ( user_id, display_name ),
        ServiceItem (
          service_item_id,
          description,
          item_cost,
          ServiceType ( service_type_id, name, service_group )
        )
      `)
      .order('performed_on', { ascending: false })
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
    console.error('Error fetching service records:', error);
    res.status(500).json({ error: 'Failed to fetch service records' });
  }
});

// POST /api/service - any signed-in member may log service, owner or employee.
// This is the write that an employee CAN do but cannot do on another garage.
router.post('/', requireIdentity, async (req, res) => {
  try {
    const {
      vehicle_id,
      shop_id,
      shop_name_snapshot,
      performed_on,
      odometer_miles,
      total_cost,
      currency = 'USD',
      notes,
      items
    } = req.body;

    const missing = [];
    if (!vehicle_id) missing.push('vehicle_id');
    if (!performed_on) missing.push('performed_on');
    if (missing.length) {
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
    }

    const allowed = await accessibleVehicleIds(req);
    if (allowed !== null && !allowed.includes(vehicle_id)) {
      return res.status(403).json({ error: 'That vehicle belongs to another garage.' });
    }

    // recorded_by comes from the server-side identity, never from the client.
    const { data: serviceData, error: serviceError } = await req.supabase
      .from('ServiceRecord')
      .insert([{
        vehicle_id,
        recorded_by: req.identity.user.user_id,
        shop_id: shop_id || null,
        shop_name_snapshot: shop_name_snapshot || null,
        performed_on,
        odometer_miles: odometer_miles || null,
        total_cost: total_cost || null,
        currency,
        notes: notes || null
      }])
      .select()
      .single();

    if (serviceError) throw serviceError;

    if (Array.isArray(items) && items.length > 0) {
      const serviceItems = items
        .filter((item) => item && item.service_type_id)
        .map((item) => ({
          service_record_id: serviceData.service_record_id,
          service_type_id: item.service_type_id,
          description: item.description || null,
          item_cost: item.item_cost || null
        }));

      if (serviceItems.length) {
        const { error: itemsError } = await req.supabase.from('ServiceItem').insert(serviceItems);
        if (itemsError) throw itemsError;
      }
    }

    // A service visit usually comes with an odometer reading - record it so
    // the maintenance projections stay accurate.
    if (odometer_miles) {
      await req.supabase.from('MileageEntry').insert([{
        vehicle_id,
        entered_by: req.identity.user.user_id,
        odometer_miles,
        observed_at: new Date(performed_on).toISOString(),
        entry_source: req.identity.primaryRole === 'employee' ? 'employee' : 'owner',
        comment: 'Recorded with service visit'
      }]);
    }

    res.status(201).json(serviceData);
  } catch (error) {
    console.error('Error creating service record:', error);
    res.status(500).json({ error: 'Failed to create service record' });
  }
});

// GET /api/service/types - the service types, for form dropdowns.
router.get('/types/all', async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('ServiceType')
      .select('service_type_id, name, service_group, description')
      .order('name');
    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching service types:', error);
    res.status(500).json({ error: 'Failed to fetch service types' });
  }
});

module.exports = router;
