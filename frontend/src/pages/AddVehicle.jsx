import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createVehicle } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// Owner-only. The Level 3 spec made year, make, model and current mileage
// required, so those are enforced here and again in the API.
function AddVehicle() {
  const navigate = useNavigate();
  const { isOwner, garages, checking, isSignedIn } = useAuth();
  const [form, setForm] = useState({
    garage_id: '', display_label: '', make: '', model: '', model_year: '',
    current_mileage: '', vin: '', license_plate: '', usage_type: 'personal',
    estimated_daily_miles: ''
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Default to the first garage the user actually owns.
  useEffect(() => {
    const owned = garages.filter((g) => g.role === 'owner');
    if (owned.length && !form.garage_id) {
      setForm((f) => ({ ...f, garage_id: owned[0].garage_id }));
    }
  }, [garages, form.garage_id]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);

    const required = [
      ['garage_id', 'Garage'], ['display_label', 'Vehicle name'], ['make', 'Make'],
      ['model', 'Model'], ['model_year', 'Year'], ['current_mileage', 'Current mileage']
    ];
    for (const [key, label] of required) {
      if (!form[key]) return setError(`${label} is required.`);
    }
    const year = Number(form.model_year);
    if (year < 1900 || year > new Date().getFullYear() + 2) {
      return setError('Enter a plausible model year.');
    }

    setSaving(true);
    try {
      const created = await createVehicle({
        garage_id: form.garage_id,
        display_label: form.display_label,
        make: form.make,
        model: form.model,
        model_year: year,
        current_mileage: Number(form.current_mileage),
        vin: form.vin || null,
        license_plate: form.license_plate || null,
        usage_type: form.usage_type,
        estimated_daily_miles: form.estimated_daily_miles ? Number(form.estimated_daily_miles) : null
      });
      navigate(`/vehicles/${created.vehicle_id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (checking) {
    return <div style={s.page}><p style={s.muted}>Checking your permissions...</p></div>;
  }

  if (!isOwner) {
    return (
      <div style={s.page}>
        <h1 style={s.title}>Add a vehicle</h1>
        <div style={{ ...s.infoBox, marginTop: '1.25rem' }}>
          {isSignedIn
            ? 'Only garage owners can register a vehicle. You are signed in as an employee, which can log service and mileage instead.'
            : 'Sign in as a garage owner to register a vehicle.'}
          {' '}
          <Link to={isSignedIn ? '/service' : '/login'} style={s.link}>
            {isSignedIn ? 'Go to service logging' : 'Go to sign in'} &rarr;
          </Link>
        </div>
      </div>
    );
  }

  const ownedGarages = garages.filter((g) => g.role === 'owner');

  return (
    <div style={s.page}>
      <h1 style={s.title}>Add a vehicle</h1>
      <p style={s.lede}>Fields marked * are required.</p>

      {error && <div style={{ ...s.errorBox, marginTop: '1.25rem' }}>{error}</div>}

      <form onSubmit={submit} style={{ ...s.card, marginTop: '1.5rem', maxWidth: '760px' }}>
        <div style={s.formGrid}>
          <div style={s.field}>
            <label style={s.label} htmlFor="garage_id">Garage *</label>
            <select id="garage_id" name="garage_id" style={s.input} value={form.garage_id} onChange={change}>
              {ownedGarages.map((g) => (
                <option key={g.garage_id} value={g.garage_id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="display_label">Vehicle name *</label>
            <input id="display_label" name="display_label" style={s.input}
              value={form.display_label} onChange={change} placeholder="e.g. My Honda Civic" />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="model_year">Year *</label>
            <input id="model_year" name="model_year" type="number" style={s.input}
              value={form.model_year} onChange={change} placeholder="2018" />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="make">Make *</label>
            <input id="make" name="make" style={s.input} value={form.make} onChange={change} placeholder="Honda" />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="model">Model *</label>
            <input id="model" name="model" style={s.input} value={form.model} onChange={change} placeholder="Civic" />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="current_mileage">Current mileage *</label>
            <input id="current_mileage" name="current_mileage" type="number" min="0" style={s.input}
              value={form.current_mileage} onChange={change} placeholder="45250" />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="usage_type">Usage type *</label>
            <select id="usage_type" name="usage_type" style={s.input} value={form.usage_type} onChange={change}>
              <option value="personal">Personal</option>
              <option value="rental">Rental</option>
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="vin">VIN</label>
            <input id="vin" name="vin" style={s.input} value={form.vin} onChange={change} />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="license_plate">License plate</label>
            <input id="license_plate" name="license_plate" style={s.input} value={form.license_plate} onChange={change} />
          </div>
          <div style={s.field}>
            <label style={s.label} htmlFor="estimated_daily_miles">Estimated miles/day</label>
            <input id="estimated_daily_miles" name="estimated_daily_miles" type="number" step="0.1" min="0"
              style={s.input} value={form.estimated_daily_miles} onChange={change} placeholder="25.5" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button type="submit" style={s.button} disabled={saving}>
            {saving ? 'Saving...' : 'Register vehicle'}
          </button>
          <Link to="/vehicles" style={s.buttonSecondary}>Cancel</Link>
        </div>
        <p style={{ ...s.muted, marginTop: '0.75rem' }}>
          The current mileage you enter is stored as the vehicle&apos;s opening
          odometer reading, which the maintenance projections build on.
        </p>
      </form>
    </div>
  );
}

export default AddVehicle;
