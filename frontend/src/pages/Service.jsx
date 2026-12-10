import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  getServiceRecords, getVehicles, getShops, getServiceTypes, createServiceRecord
} from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// LIVE DATA PAGE 3.
// Reads ServiceRecord joined to Vehicle, Shop, User and ServiceItem/ServiceType.
// The form performs a real INSERT through the API. Both owners and employees
// may log service; anonymous visitors can read but the form is hidden.
function Service() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [shops, setShops] = useState([]);
  const [types, setTypes] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { isSignedIn, role, user } = useAuth();

  // Built lazily so today's date is not computed during render.
  const makeEmptyForm = () => ({
    vehicle_id: '', performed_on: new Date().toISOString().slice(0, 10),
    odometer_miles: '', shop_id: '', service_type_id: '', total_cost: '', notes: ''
  });
  const [form, setForm] = useState(makeEmptyForm);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getServiceRecords(filter || undefined);
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { loadRecords(); }, [loadRecords, user?.user_id]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([getVehicles(), getShops(), getServiceTypes()]).then((results) => {
      if (cancelled) return;
      const [v, sh, t] = results;
      if (v.status === 'fulfilled' && Array.isArray(v.value)) setVehicles(v.value);
      if (sh.status === 'fulfilled' && Array.isArray(sh.value)) setShops(sh.value);
      if (t.status === 'fulfilled' && Array.isArray(t.value)) setTypes(t.value);
    });
    return () => { cancelled = true; };
  }, [user?.user_id]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(null);

    if (!form.vehicle_id) return setFormError('Choose a vehicle.');
    if (!form.performed_on) return setFormError('Enter the date the work was done.');

    setSaving(true);
    try {
      const chosenShop = shops.find((sh) => sh.shop_id === form.shop_id);
      await createServiceRecord({
        vehicle_id: form.vehicle_id,
        performed_on: form.performed_on,
        odometer_miles: form.odometer_miles ? Number(form.odometer_miles) : null,
        shop_id: form.shop_id || null,
        shop_name_snapshot: chosenShop ? chosenShop.name : null,
        total_cost: form.total_cost ? Number(form.total_cost) : null,
        currency: 'USD',
        notes: form.notes || null,
        items: form.service_type_id
          ? [{ service_type_id: form.service_type_id, item_cost: form.total_cost ? Number(form.total_cost) : null }]
          : []
      });
      setSuccess('Service record saved to Supabase.');
      setForm(makeEmptyForm());
      setShowForm(false);
      await loadRecords();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const total = records.reduce((sum, r) => sum + (Number(r.total_cost) || 0), 0);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Service history</h1>
          <p style={s.lede}>
            Completed work, newest first.
            {isSignedIn
              ? ` Scoped to your garages as ${s.withArticle(role)}.`
              : ' Showing the public demo data set. Sign in to log new work.'}
          </p>
        </div>
        {isSignedIn
          ? (
            <button type="button" style={s.button} onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Log service'}
            </button>
          )
          : <Link to="/login" style={s.buttonSecondary}>Sign in to log service</Link>}
      </div>

      {success && <div style={{ ...s.infoBox, background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>{success}</div>}

      {error && (
        <div style={s.errorBox}>
          <strong>Could not load service records.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      {showForm && isSignedIn && (
        <form onSubmit={submit} style={{ ...s.card, marginBottom: '1.5rem' }}>
          <h2 style={s.cardTitle}>Log completed service</h2>
          {formError && <div style={s.errorBox}>{formError}</div>}
          <div style={s.formGrid}>
            <div style={s.field}>
              <label style={s.label} htmlFor="vehicle_id">Vehicle *</label>
              <select id="vehicle_id" name="vehicle_id" style={s.input} value={form.vehicle_id} onChange={change}>
                <option value="">Choose...</option>
                {vehicles.map((v) => (
                  <option key={v.vehicle_id} value={v.vehicle_id}>{v.display_label}</option>
                ))}
              </select>
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="performed_on">Date performed *</label>
              <input id="performed_on" name="performed_on" type="date" style={s.input} value={form.performed_on} onChange={change} />
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="service_type_id">Service type</label>
              <select id="service_type_id" name="service_type_id" style={s.input} value={form.service_type_id} onChange={change}>
                <option value="">Not specified</option>
                {types.map((t) => (
                  <option key={t.service_type_id} value={t.service_type_id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="shop_id">Shop</label>
              <select id="shop_id" name="shop_id" style={s.input} value={form.shop_id} onChange={change}>
                <option value="">Not specified</option>
                {shops.map((sh) => (
                  <option key={sh.shop_id} value={sh.shop_id}>{sh.name}</option>
                ))}
              </select>
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="odometer_miles">Odometer at service</label>
              <input id="odometer_miles" name="odometer_miles" type="number" min="0" style={s.input} value={form.odometer_miles} onChange={change} placeholder="e.g. 45250" />
            </div>
            <div style={s.field}>
              <label style={s.label} htmlFor="total_cost">Total cost (USD)</label>
              <input id="total_cost" name="total_cost" type="number" min="0" step="0.01" style={s.input} value={form.total_cost} onChange={change} placeholder="e.g. 55.00" />
            </div>
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" rows="2" style={s.input} value={form.notes} onChange={change} />
          </div>
          <button type="submit" style={s.button} disabled={saving}>
            {saving ? 'Saving...' : 'Save service record'}
          </button>
          <p style={{ ...s.muted, marginTop: '0.6rem' }}>
            Recording an odometer reading here also adds a mileage entry, which
            keeps the maintenance projections accurate.
          </p>
        </form>
      )}

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div>
          <label style={s.label} htmlFor="filter">Filter by vehicle</label>
          <select id="filter" style={s.input} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.vehicle_id} value={v.vehicle_id}>{v.display_label}</option>
            ))}
          </select>
        </div>
        {records.length > 0 && (
          <p style={{ ...s.muted, margin: 0 }}>
            {records.length} record{records.length === 1 ? '' : 's'}, ${total.toFixed(2)} total
          </p>
        )}
      </div>

      {loading && <p style={s.muted}>Loading service records from Supabase...</p>}

      {!loading && !error && records.length === 0 && (
        <div style={s.emptyBox}><p style={{ margin: 0 }}>No service records for this selection yet.</p></div>
      )}

      {records.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Date</th>
                <th style={s.th}>Vehicle</th>
                <th style={s.th}>Work done</th>
                <th style={s.th}>Shop</th>
                <th style={s.th}>Odometer</th>
                <th style={s.th}>Cost</th>
                <th style={s.th}>Logged by</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.service_record_id}>
                  <td style={s.td}>{r.performed_on}</td>
                  <td style={s.td}>
                    <Link to={`/vehicles/${r.Vehicle?.vehicle_id}`} style={s.link}>
                      {r.Vehicle?.display_label}
                    </Link>
                  </td>
                  <td style={s.td}>
                    {(r.ServiceItem || []).length === 0 && <span style={s.muted}>not itemised</span>}
                    {(r.ServiceItem || []).map((it) => (
                      <div key={it.service_item_id}>
                        {it.ServiceType?.name}
                        {it.description && <div style={s.muted}>{it.description}</div>}
                      </div>
                    ))}
                    {r.notes && <div style={s.muted}>{r.notes}</div>}
                  </td>
                  <td style={s.td}>{r.Shop?.name || r.shop_name_snapshot || <span style={s.muted}>--</span>}</td>
                  <td style={s.td}>
                    {r.odometer_miles != null ? `${r.odometer_miles.toLocaleString()} mi` : '--'}
                  </td>
                  <td style={s.td}>
                    {r.total_cost != null ? `$${Number(r.total_cost).toFixed(2)}` : '--'}
                  </td>
                  <td style={{ ...s.td, ...s.muted }}>{r.User?.display_name || '--'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Service;
