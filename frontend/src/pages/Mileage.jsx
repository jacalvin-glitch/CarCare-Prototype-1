import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getMileageEntries, getVehicles, createMileageEntry } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// Live odometer log. Owners and employees may both add readings; the API
// records which role the reading came from and rejects readings that go
// backwards.
function Mileage() {
  const [entries, setEntries] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ vehicle_id: '', odometer_miles: '', comment: '' });
  const { isSignedIn, role, user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMileageEntries(filter || undefined);
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load, user?.user_id]);

  useEffect(() => {
    let cancelled = false;
    getVehicles()
      .then((d) => { if (!cancelled && Array.isArray(d)) setVehicles(d); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [user?.user_id]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(null);
    if (!form.vehicle_id) return setFormError('Choose a vehicle.');
    if (form.odometer_miles === '') return setFormError('Enter the odometer reading.');

    setSaving(true);
    try {
      await createMileageEntry({
        vehicle_id: form.vehicle_id,
        odometer_miles: Number(form.odometer_miles),
        observed_at: new Date().toISOString(),
        comment: form.comment || null
      });
      setSuccess('Reading saved.');
      setForm({ vehicle_id: '', odometer_miles: '', comment: '' });
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Mileage</h1>
      <p style={s.lede}>
        Odometer readings, newest first.
        {isSignedIn ? ` Scoped to your garages as ${s.withArticle(role)}.` : ' Showing the public demo data set.'}
      </p>

      {success && <div style={{ ...s.infoBox, background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534', marginTop: '1.25rem' }}>{success}</div>}
      {error && (
        <div style={{ ...s.errorBox, marginTop: '1.25rem' }}>
          <strong>Could not load mileage entries.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      {isSignedIn ? (
        <form onSubmit={submit} style={{ ...s.card, margin: '1.5rem 0' }}>
          <h2 style={s.cardTitle}>Record a reading</h2>
          {formError && <div style={s.errorBox}>{formError}</div>}
          <div style={s.formGrid}>
            <div style={s.field}>
              <label style={s.label} htmlFor="m_vehicle">Vehicle *</label>
              <select id="m_vehicle" style={s.input} value={form.vehicle_id}
                onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}>
                <option value="">Choose...</option>
                {vehicles.map((v) => (
                  <option key={v.vehicle_id} value={v.vehicle_id}>{v.display_label}</option>
                ))}
              </select>
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="m_odo">Odometer (miles) *</label>
              <input id="m_odo" type="number" min="0" style={s.input} value={form.odometer_miles}
                onChange={(e) => setForm({ ...form, odometer_miles: e.target.value })} />
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="m_note">Comment</label>
              <input id="m_note" style={s.input} value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })} />
            </div>
          </div>
          <button type="submit" style={s.button} disabled={saving}>
            {saving ? 'Saving...' : 'Save reading'}
          </button>
        </form>
      ) : (
        <div style={{ ...s.infoBox, marginTop: '1.25rem' }}>
          <Link to="/login" style={s.link}>Sign in</Link> as a demo user to record readings.
        </div>
      )}

      <div style={{ marginBottom: '1.25rem', maxWidth: '280px' }}>
        <label style={s.label} htmlFor="m_filter">Filter by vehicle</label>
        <select id="m_filter" style={s.input} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All vehicles</option>
          {vehicles.map((v) => (
            <option key={v.vehicle_id} value={v.vehicle_id}>{v.display_label}</option>
          ))}
        </select>
      </div>

      {loading && <p style={s.muted}>Loading...</p>}
      {!loading && !error && entries.length === 0 && (
        <div style={s.emptyBox}><p style={{ margin: 0 }}>No mileage entries for this selection.</p></div>
      )}

      {entries.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Observed</th>
                <th style={s.th}>Vehicle</th>
                <th style={s.th}>Odometer</th>
                <th style={s.th}>Source</th>
                <th style={s.th}>Entered by</th>
                <th style={s.th}>Comment</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.mileage_entry_id}>
                  <td style={s.td}>{new Date(e.observed_at).toLocaleDateString()}</td>
                  <td style={s.td}>
                    <Link to={`/vehicles/${e.Vehicle?.vehicle_id}`} style={s.link}>
                      {e.Vehicle?.display_label}
                    </Link>
                  </td>
                  <td style={s.td}>{e.odometer_miles?.toLocaleString()} mi</td>
                  <td style={s.td}>
                    <span style={e.entry_source === 'employee' ? s.badgeGreen : s.badge}>
                      {e.entry_source}
                    </span>
                  </td>
                  <td style={s.td}>{e.User?.display_name || '--'}</td>
                  <td style={{ ...s.td, ...s.muted }}>{e.comment || '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Mileage;
