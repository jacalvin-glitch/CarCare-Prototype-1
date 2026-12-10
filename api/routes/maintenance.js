const express = require('express');
const router = express.Router();
const { accessibleVehicleIds } = require('../middleware/identity');

function addMonths(date, months) {
  const d = new Date(date);
  const target = d.getMonth() + months;
  d.setMonth(target);
  return d;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// GET /api/maintenance - upcoming and overdue maintenance, computed live.
//
// For each enabled MaintenanceRule we work out the baseline (the last service
// of that type, falling back to the rule's own baseline), project the next due
// point by mileage and by date, then compare against the vehicle's latest
// odometer reading and today.
router.get('/', async (req, res) => {
  try {
    const { vehicle_id, status } = req.query;

    let ruleQuery = req.supabase
      .from('MaintenanceRule')
      .select(`
        *,
        Vehicle ( vehicle_id, display_label, make, model, model_year, garage_id, estimated_daily_miles ),
        ServiceType ( service_type_id, name, service_group )
      `)
      .eq('is_enabled', true);

    const allowed = await accessibleVehicleIds(req);
    if (allowed !== null) {
      if (allowed.length === 0) return res.json([]);
      ruleQuery = ruleQuery.in('vehicle_id', allowed);
    }
    if (vehicle_id) {
      if (allowed !== null && !allowed.includes(vehicle_id)) {
        return res.status(403).json({ error: 'That vehicle belongs to another garage.' });
      }
      ruleQuery = ruleQuery.eq('vehicle_id', vehicle_id);
    }

    const { data: rules, error: rulesError } = await ruleQuery;
    if (rulesError) throw rulesError;
    if (!rules || rules.length === 0) return res.json([]);

    const vehicleIds = [...new Set(rules.map((r) => r.vehicle_id))];

    // Latest odometer reading per vehicle.
    const { data: mileageRows, error: mileageError } = await req.supabase
      .from('MileageEntry')
      .select('vehicle_id, odometer_miles, observed_at')
      .in('vehicle_id', vehicleIds)
      .order('observed_at', { ascending: false });
    if (mileageError) throw mileageError;

    const currentMiles = {};
    for (const row of mileageRows || []) {
      if (!(row.vehicle_id in currentMiles)) currentMiles[row.vehicle_id] = row;
    }

    // Service history, so we can find the last service of each type.
    const { data: serviceRows, error: serviceError } = await req.supabase
      .from('ServiceRecord')
      .select('vehicle_id, performed_on, odometer_miles, ServiceItem ( service_type_id )')
      .in('vehicle_id', vehicleIds)
      .order('performed_on', { ascending: false });
    if (serviceError) throw serviceError;

    const lastService = {}; // `${vehicle_id}:${service_type_id}` -> record
    for (const rec of serviceRows || []) {
      for (const item of rec.ServiceItem || []) {
        const key = `${rec.vehicle_id}:${item.service_type_id}`;
        if (!(key in lastService)) lastService[key] = rec;
      }
    }

    const today = new Date();

    const results = rules.map((rule) => {
      const last = lastService[`${rule.vehicle_id}:${rule.service_type_id}`] || null;
      const latest = currentMiles[rule.vehicle_id] || null;
      const current = latest ? latest.odometer_miles : null;

      const baselineMiles = last && last.odometer_miles != null
        ? last.odometer_miles
        : rule.baseline_miles;
      const baselineDate = last && last.performed_on
        ? new Date(last.performed_on)
        : (rule.baseline_on ? new Date(rule.baseline_on) : null);

      const dueMiles = (baselineMiles != null && rule.interval_miles)
        ? baselineMiles + rule.interval_miles
        : null;
      const dueDate = (baselineDate && rule.interval_months)
        ? addMonths(baselineDate, rule.interval_months)
        : null;

      const milesRemaining = (dueMiles != null && current != null) ? dueMiles - current : null;
      const daysRemaining = dueDate ? Math.round((dueDate - today) / DAY_MS) : null;

      const overdue = (milesRemaining != null && milesRemaining <= 0)
        || (daysRemaining != null && daysRemaining < 0);
      const dueSoon = !overdue && (
        (milesRemaining != null && milesRemaining <= (rule.advance_miles || 0))
        || (daysRemaining != null && daysRemaining <= (rule.advance_days || 0))
      );

      // Rough projection of when the mileage threshold lands, using the
      // vehicle's estimated daily usage.
      const daily = rule.Vehicle?.estimated_daily_miles
        ? Number(rule.Vehicle.estimated_daily_miles)
        : null;
      const projectedDaysByMiles = (milesRemaining != null && daily && daily > 0)
        ? Math.round(milesRemaining / daily)
        : null;

      return {
        maintenance_rule_id: rule.maintenance_rule_id,
        vehicle: rule.Vehicle,
        service_type: rule.ServiceType,
        interval_miles: rule.interval_miles,
        interval_months: rule.interval_months,
        source_label: rule.source_label,
        current_odometer: current,
        current_odometer_observed_at: latest ? latest.observed_at : null,
        last_performed_on: last ? last.performed_on : null,
        last_performed_odometer: last ? last.odometer_miles : null,
        due_miles: dueMiles,
        due_date: dueDate ? dueDate.toISOString().slice(0, 10) : null,
        miles_remaining: milesRemaining,
        days_remaining: daysRemaining,
        projected_days_by_mileage: projectedDaysByMiles,
        status: overdue ? 'overdue' : (dueSoon ? 'due_soon' : 'ok')
      };
    });

    const order = { overdue: 0, due_soon: 1, ok: 2 };
    results.sort((a, b) => {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      const am = a.miles_remaining == null ? Infinity : a.miles_remaining;
      const bm = b.miles_remaining == null ? Infinity : b.miles_remaining;
      return am - bm;
    });

    res.json(status ? results.filter((r) => r.status === status) : results);
  } catch (error) {
    console.error('Error computing maintenance:', error);
    res.status(500).json({ error: 'Failed to compute maintenance schedule' });
  }
});

module.exports = router;
