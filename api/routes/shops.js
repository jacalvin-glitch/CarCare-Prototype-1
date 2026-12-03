const express = require('express');
const router = express.Router();

// GET /api/shops - List shops with optional filters
router.get('/', async (req, res) => {
  try {
    const { locality, sort_by = 'rating' } = req.query;

    let query = req.supabase
      .from('Shop')
      .select(`
        *,
        ShopService (
          service_type_id,
          ServiceType (
            service_type_id,
            name,
            service_group
          ),
          price_low,
          price_high,
          currency,
          price_kind
        )
      `);

    if (locality) {
      query = query.ilike('locality', `%${locality}%`);
    }

    // Apply sorting
    if (sort_by === 'rating') {
      query = query.order('average_rating', { ascending: false, nullsFirst: false });
    } else if (sort_by === 'price_low') {
      // This is a simplified sort - in production you'd want more complex logic
      query = query.order('average_rating', { ascending: false });
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching shops:', error);
    res.status(500).json({ error: 'Failed to fetch shops' });
  }
});

// GET /api/shops/:id - Get shop details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await req.supabase
      .from('Shop')
      .select(`
        *,
        ShopService (
          shop_service_id,
          service_type_id,
          ServiceType (
            service_type_id,
            name,
            service_group,
            description
          ),
          price_low,
          price_high,
          currency,
          price_kind,
          source_url,
          checked_at
        )
      `)
      .eq('shop_id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Shop not found' });
      }
      throw error;
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching shop:', error);
    res.status(500).json({ error: 'Failed to fetch shop' });
  }
});

module.exports = router;
