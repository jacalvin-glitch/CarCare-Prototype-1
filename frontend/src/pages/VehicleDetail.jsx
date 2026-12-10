import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getVehicle, getMileageEntries, getServiceRecords, getMaintenance } from '../api';
import * as s from '../styles';

// Single vehicle, with its live mileage log, service history and projected
// maintenance pulled together.
function VehicleDetail() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [mileage, setMileage] = useState([]);
  const [service, setService] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getVehicle(id)
      .then(async (v) => {
        if (cancelled) return;
        setVehicle(v);
        const [m, sv, mt] = await Promise.allSettled([
          getMileageEntries(id), getServiceRecords(id), getMaintenance({ vehicle_id: id })
        ]);
        if (cancelled) return;
        if (m.status === 'fulfilled' && Array.isArray(m.value)) setMileage(m.value);
        if (sv.status === 'fulfilled' && Array.isArray(sv.value)) setService(sv.value);
        if (mt.status === 'fulfilled' && Array.isArray(mt.value)) setMaintenance(mt.value);
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div style={s.page}><p style={s.muted}>Loading vehicle...</p></div>;

  if (error) {
    return (
      <div style={s.page}>
        <div style={s.errorBox}>
          <strong>Could not load that vehicle.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
        <Link to="/vehicles" style={s.link}>&larr; Back to vehicles</Link>
      </div>
    );
  }

  if (!vehicle) return null;

  const totalSpend = service.reduce((sum, r) => sum + (Number(r.total_cost) || 0), 0);

  return (
    <div style={s.page}>
      <Link to="/vehicles" style={s.link}>&larr; Back to vehicles</Link>

      <div style={{ ...s.header, marginTop: '1rem' }}>
        <div>
          <h1 style={s.title}>{vehicle.display_label}</h1>
          <p style={s.lede}>
            {vehicle.model_year} {vehicle.make} {vehicle.model}
            {vehicle.Garage ? ` -- ${vehicle.Garage.name}` : ''}
          </p>
        </div>
        {vehicle.archived_at
          ? <span style={s.badgeGray}>archived</span>
          : <span style={vehicle.usage_type === 'rental' ? s.badgeGreen : s.badge}>{vehicle.usage_type}</span>}
      </div>

      <div style={{ ...s.grid, marginBottom: '2rem' }}>
        <div style={s.card}>
          <h2 style={s.cardTitle}>Current mileage</h2>
          <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>
            {vehicle.current_mileage != null ? vehicle.current_mileage.toLocaleString() : '--'}
          </p>
          <p style={s.muted}>
            {vehicle.current_mileage_observed_at
              ? `as of ${new Date(vehicle.current_mileage_observed_at).toLocaleDateString()}`
              : 'no reading recorded'}
          </p>
        </div>
        <div style={s.card}>
          <h2 style={s.cardTitle}>Identification</h2>
          <p style={s.row}>VIN: {vehicle.vin || '--'}</p>
          <p style={s.row}>Plate: {vehicle.license_plate || '--'}</p>
          <p style={s.row}>
            Estimated use: {vehicle.estimated_daily_miles ? `${vehicle.estimated_daily_miles} mi/day` : '--'}
          </p>
        </div>
        <div style={s.card}>
          <h2 style={s.cardTitle}>Spend to date</h2>
          <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>${totalSpend.toFixed(2)}</p>
          <p style={s.muted}>across {service.length} service record{service.length === 1 ? '' : 's'}</p>
        </div>
      </div>

      <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>Maintenance outlook</h2>
      {maintenance.length === 0
        ? <div style={{ ...s.emptyBox, marginBottom: '2rem' }}><p style={{ margin: 0 }}>No maintenance rules for this vehicle.</p></div>
        : (
          <table style={{ ...s.table, marginBottom: '2rem' }}>
            <thead>
              <tr>
                <th style={s.th}>Service</th><th style={s.th}>Status</th>
                <th style={s.th}>Due at</th><th style={s.th}>Remaining</th>
              </tr>
            </thead>
            <tbody>
              {maintenance.map((m) => (
                <tr key={m.maintenance_rule_id}>
                  <td style={s.td}>{m.service_type?.name}</td>
                  <td style={s.td}>
                    <span style={m.status === 'overdue' ? s.badgeRed : (m.status === 'due_soon' ? s.badgeAmber : s.badgeGreen)}>
                      {m.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={s.td}>
                    {m.due_miles != null ? `${m.due_miles.toLocaleString()} mi` : '--'}
                    {m.due_date && <div style={s.muted}>or {m.due_date}</div>}
                  </td>
                  <td style={s.td}>
                    {m.miles_remaining != null ? `${m.miles_remaining.toLocaleString()} mi` : '--'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>Service history</h2>
      {service.length === 0
        ? <div style={{ ...s.emptyBox, marginBottom: '2rem' }}><p style={{ margin: 0 }}>No service recorded yet.</p></div>
        : (
          <table style={{ ...s.table, marginBottom: '2rem' }}>
            <thead>
              <tr>
                <th style={s.th}>Date</th><th style={s.th}>Work</th>
                <th style={s.th}>Shop</th><th style={s.th}>Odometer</th><th style={s.th}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {service.map((r) => (
                <tr key={r.service_record_id}>
                  <td style={s.td}>{r.performed_on}</td>
                  <td style={s.td}>
                    {(r.ServiceItem || []).map((it) => (
                      <div key={it.service_item_id}>{it.ServiceType?.name}</div>
                    ))}
                    {r.notes && <div style={s.muted}>{r.notes}</div>}
                  </td>
                  <td style={s.td}>{r.Shop?.name || r.shop_name_snapshot || '--'}</td>
                  <td style={s.td}>{r.odometer_miles != null ? `${r.odometer_miles.toLocaleString()} mi` : '--'}</td>
                  <td style={s.td}>{r.total_cost != null ? `$${Number(r.total_cost).toFixed(2)}` : '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>Mileage log</h2>
      {mileage.length === 0
        ? <div style={s.emptyBox}><p style={{ margin: 0 }}>No readings yet.</p></div>
        : (
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Observed</th><th style={s.th}>Odometer</th>
                <th style={s.th}>Source</th><th style={s.th}>Comment</th>
              </tr>
            </thead>
            <tbody>
              {mileage.map((m) => (
                <tr key={m.mileage_entry_id}>
                  <td style={s.td}>{new Date(m.observed_at).toLocaleDateString()}</td>
                  <td style={s.td}>{m.odometer_miles?.toLocaleString()} mi</td>
                  <td style={s.td}>
                    <span style={m.entry_source === 'employee' ? s.badgeGreen : s.badge}>{m.entry_source}</span>
                  </td>
                  <td style={{ ...s.td, ...s.muted }}>{m.comment || '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}

export default VehicleDetail;
