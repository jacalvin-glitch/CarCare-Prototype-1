const express = require('express');
const router = express.Router();

// GET /api/service - List service records
router.get('/', async (req, res) => {
  try {
    const { vehicle_id, limit = 20 } = req.query;

    let query = req.supabase
      .from('ServiceRecord')
      .select(`
        *,
        Vehicle (
          vehicle_id,
          display_label,
          make,
          model
        ),
        Shop (
          shop_id,
          name,
          address,
          locality
        ),
        ServiceItem (
          service_item_id,
          ServiceType (
            service_type_id,
            name,
            service_group
          ),
          description,
          item_cost
        )
      `)
      .order('performed_on', { ascending: false })
      .limit(limit);

    if (vehicle_id) {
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

// POST /api/service - Create a new service record
router.post('/', async (req, res) => {
  try {
    const {
      vehicle_id,
      recorded_by,
      shop_id,
      shop_name_snapshot,
      performed_on,
      odometer_miles,
      total_cost,
      currency,
      notes,
      items
    } = req.body;

    // Validation
    if (!vehicle_id || !recorded_by || !performed_on || !currency) {
      return res.status(400).json({
        error: 'Missing required fields: vehicle_id, recorded_by, performed_on, currency'
      });
    }

    // Insert service record
    const { data: serviceData, error: serviceError } = await req.supabase
      .from('ServiceRecord')
      .insert([{
        vehicle_id,
        recorded_by,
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

    // Insert service items if provided
    if (items && items.length > 0) {
      const serviceItems = items.map(item => ({
        service_record_id: serviceData.service_record_id,
        service_type_id: item.service_type_id,
        description: item.description || null,
        item_cost: item.item_cost || null
      }));

      const { error: itemsError } = await req.supabase
        .from('ServiceItem')
        .insert(serviceItems);

      if (itemsError) throw itemsError;
    }

    res.status(201).json(serviceData);
  } catch (error) {
    console.error('Error creating service record:', error);
    res.status(500).json({ error: 'Failed to create service record' });
  }
});

module.exports = router;
