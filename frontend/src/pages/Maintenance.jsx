import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMaintenance, getVehicles } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// LIVE DATA PAGE 2.
// The API joins MaintenanceRule, ServiceType, the vehicle's latest
// MileageEntry and its ServiceRecord history, then projects what is due.
// Nothing here is hardcoded - change an odometer reading and this moves.
const STATUS = {
  overdue: { label: 'Overdue', style: s.badgeRed },
  due_soon: { label: 'Due soon', style: s.badgeAmber },
  ok: { label: 'On track', style: s.badgeGreen }
};

function Maintenance() {
  const [items, setItems] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSignedIn, role, user } = useAuth();

  useEffect(() => {
    let cancelled = false;
    getVehicles()
      .then((data) => { if (!cancelled) setVehicles(Array.isArray(data) ? data : []); })
      .catch(() => { /* the filter just stays empty */ });
    return () => { cancelled = true; };
  }, [user?.user_id]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const params = {};
    if (vehicleFilter) params.vehicle_id = vehicleFilter;
    if (statusFilter) params.status = statusFilter;

    getMaintenance(params)
      .then((data) => { if (!cancelled) { setItems(Array.isArray(data) ? data : []); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err.message); setItems([]); setLoading(false); } });
    return () => { cancelled = true; };
  }, [vehicleFilter, statusFilter, user?.user_id]);

  const counts = items.reduce((acc, i) => {
    acc[i.status] = (acc[i.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Maintenance &amp; Service</h1>
          <p style={s.lede}>
            Upcoming and overdue work, projected from each vehicle&apos;s service
            history and latest odometer reading.
            {isSignedIn ? ` Scoped to your garages as ${s.withArticle(role)}.` : ' Showing the public demo data set.'}
          </p>
        </div>
        <Link to="/service" style={s.button}>Log a service</Link>
      </div>

      {error && (
        <div style={s.errorBox}>
          <strong>Could not load the maintenance schedule.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <span style={s.badgeRed}>{counts.overdue || 0} overdue</span>
          <span style={s.badgeAmber}>{counts.due_soon || 0} due soon</span>
          <span style={s.badgeGreen}>{counts.ok || 0} on track</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div>
          <label style={s.label} htmlFor="veh">Vehicle</label>
          <select id="veh" style={s.input} value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}>
            <option value="">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.vehicle_id} value={v.vehicle_id}>{v.display_label}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={s.label} htmlFor="st">Status</label>
          <select id="st" style={s.input} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Any status</option>
            <option value="overdue">Overdue</option>
            <option value="due_soon">Due soon</option>
            <option value="ok">On track</option>
          </select>
        </div>
      </div>

      {loading && <p style={s.muted}>Calculating from live data...</p>}

      {!loading && !error && items.length === 0 && (
        <div style={s.emptyBox}>
          <p style={{ margin: 0 }}>
            No maintenance rules match. Rules are attached to vehicles, so if your
            garage has no vehicles there is nothing to project yet.
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Status</th>
                <th style={s.th}>Vehicle</th>
                <th style={s.th}>Service</th>
                <th style={s.th}>Last done</th>
                <th style={s.th}>Due at</th>
                <th style={s.th}>Remaining</th>
                <th style={s.th}>Source</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const st = STATUS[i.status] || STATUS.ok;
                return (
                  <tr key={i.maintenance_rule_id}>
                    <td style={s.td}><span style={st.style}>{st.label}</span></td>
                    <td style={s.td}>
                      <Link to={`/vehicles/${i.vehicle?.vehicle_id}`} style={s.link}>
                        {i.vehicle?.display_label}
                      </Link>
                      <div style={s.muted}>
                        {i.current_odometer != null
                          ? `${i.current_odometer.toLocaleString()} miles now`
                          : 'no odometer reading'}
                      </div>
                    </td>
                    <td style={s.td}>
                      {i.service_type?.name}
                      <div style={s.muted}>
                        every {i.interval_miles ? `${i.interval_miles.toLocaleString()} mi` : '--'}
                        {i.interval_months ? ` / ${i.interval_months} mo` : ''}
                      </div>
                    </td>
                    <td style={s.td}>
                      {i.last_performed_on || <span style={s.muted}>never</span>}
                      {i.last_performed_odometer != null && (
                        <div style={s.muted}>at {i.last_performed_odometer.toLocaleString()} mi</div>
                      )}
                    </td>
                    <td style={s.td}>
                      {i.due_miles != null ? `${i.due_miles.toLocaleString()} mi` : '--'}
                      {i.due_date && <div style={s.muted}>or {i.due_date}</div>}
                    </td>
                    <td style={s.td}>
                      {i.miles_remaining != null
                        ? `${i.miles_remaining.toLocaleString()} mi`
                        : '--'}
                      {i.projected_days_by_mileage != null && i.miles_remaining > 0 && (
                        <div style={s.muted}>~{i.projected_days_by_mileage} days at current use</div>
                      )}
                      {i.days_remaining != null && i.days_remaining < 0 && (
                        <div style={s.muted}>{Math.abs(i.days_remaining)} days past date</div>
                      )}
                    </td>
                    <td style={{ ...s.td, ...s.muted }}>{i.source_label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Maintenance;
