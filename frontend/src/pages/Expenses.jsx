import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getServiceRecords, getVehicles } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// Expenses are derived live from ServiceRecord totals rather than stored
// separately, so this page always agrees with the service history.
function Expenses() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSignedIn, role, user } = useAuth();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([getServiceRecords(), getVehicles()])
      .then(([r, v]) => {
        if (cancelled) return;
        setRecords(Array.isArray(r) ? r : []);
        setVehicles(Array.isArray(v) ? v : []);
        setLoading(false);
      })
      .catch((err) => { if (!cancelled) { setError(err.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [user?.user_id]);

  const total = records.reduce((sum, r) => sum + (Number(r.total_cost) || 0), 0);

  // Group by vehicle.
  const byVehicle = {};
  for (const r of records) {
    const key = r.Vehicle?.vehicle_id || 'unknown';
    if (!byVehicle[key]) {
      byVehicle[key] = { label: r.Vehicle?.display_label || 'Unknown vehicle', total: 0, count: 0 };
    }
    byVehicle[key].total += Number(r.total_cost) || 0;
    byVehicle[key].count += 1;
  }

  // Group by service type.
  const byType = {};
  for (const r of records) {
    for (const it of r.ServiceItem || []) {
      const name = it.ServiceType?.name || 'Other';
      if (!byType[name]) byType[name] = { total: 0, count: 0 };
      byType[name].total += Number(it.item_cost) || 0;
      byType[name].count += 1;
    }
  }

  const vehicleRows = Object.entries(byVehicle).sort((a, b) => b[1].total - a[1].total);
  const typeRows = Object.entries(byType).sort((a, b) => b[1].total - a[1].total);

  return (
    <div style={s.page}>
      <h1 style={s.title}>Expenses</h1>
      <p style={s.lede}>
        Totals calculated from recorded service costs.
        {isSignedIn ? ` Scoped to your garages as ${s.withArticle(role)}.` : ' Showing the public demo data set.'}
      </p>

      {error && (
        <div style={{ ...s.errorBox, marginTop: '1.25rem' }}>
          <strong>Could not load expenses.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      {loading && <p style={s.muted}>Loading...</p>}

      {!loading && !error && records.length === 0 && (
        <div style={{ ...s.emptyBox, marginTop: '1.5rem' }}>
          <p style={{ margin: 0 }}>
            No service costs recorded yet. <Link to="/service" style={s.link}>Log a service</Link> to see totals here.
          </p>
        </div>
      )}

      {records.length > 0 && (
        <>
          <div style={{ ...s.grid, margin: '1.5rem 0 2rem' }}>
            <div style={s.card}>
              <h2 style={s.cardTitle}>Total spend</h2>
              <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>${total.toFixed(2)}</p>
              <p style={s.muted}>{records.length} service records</p>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>Average per service</h2>
              <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>
                ${records.length ? (total / records.length).toFixed(2) : '0.00'}
              </p>
              <p style={s.muted}>across {vehicleRows.length} vehicle{vehicleRows.length === 1 ? '' : 's'}</p>
            </div>
            <div style={s.card}>
              <h2 style={s.cardTitle}>Vehicles tracked</h2>
              <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>{vehicles.length}</p>
              <p style={s.muted}>in your accessible garages</p>
            </div>
          </div>

          <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>By vehicle</h2>
          <table style={{ ...s.table, marginBottom: '2rem' }}>
            <thead>
              <tr><th style={s.th}>Vehicle</th><th style={s.th}>Services</th><th style={s.th}>Total</th></tr>
            </thead>
            <tbody>
              {vehicleRows.map(([id, v]) => (
                <tr key={id}>
                  <td style={s.td}>{v.label}</td>
                  <td style={s.td}>{v.count}</td>
                  <td style={s.td}>${v.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {typeRows.length > 0 && (
            <>
              <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>By service type</h2>
              <table style={s.table}>
                <thead>
                  <tr><th style={s.th}>Service type</th><th style={s.th}>Times</th><th style={s.th}>Total</th></tr>
                </thead>
                <tbody>
                  {typeRows.map(([name, t]) => (
                    <tr key={name}>
                      <td style={s.td}>{name}</td>
                      <td style={s.td}>{t.count}</td>
                      <td style={s.td}>${t.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Expenses;
