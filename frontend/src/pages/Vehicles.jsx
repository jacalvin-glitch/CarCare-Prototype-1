import { Link } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { getVehicles, archiveVehicle } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// LIVE DATA PAGE 1.
// Reads Vehicle (joined to Garage) from Supabase through the API. The API
// scopes the list to the signed-in user's garages, so what appears here
// changes with who you are. Owners additionally get archive controls.
function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const { isSignedIn, isOwner, role, user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getVehicles(showArchived ? { include_archived: 'true' } : {});
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => { load(); }, [load, user?.user_id]);

  const toggleArchive = async (vehicle) => {
    setBusyId(vehicle.vehicle_id);
    try {
      await archiveVehicle(vehicle.vehicle_id, Boolean(vehicle.archived_at));
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Vehicles</h1>
          <p style={s.lede}>
            {isSignedIn
              ? `Showing vehicles in the garages ${user?.display_name} belongs to, as ${s.withArticle(role)}.`
              : 'Showing the full public demo data set. Sign in as a demo user to see a single garage.'}
          </p>
        </div>
        {isOwner && <Link to="/vehicles/add" style={s.button}>+ Add Vehicle</Link>}
      </div>

      {error && (
        <div style={s.errorBox}>
          <strong>Could not load vehicles.</strong>
          <p style={{ margin: '0.4rem 0 0' }}>{error}</p>
        </div>
      )}

      <label style={{ ...s.muted, display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
        <input
          type="checkbox"
          checked={showArchived}
          onChange={(e) => setShowArchived(e.target.checked)}
        />
        Include archived vehicles
      </label>

      {loading && <p style={s.muted}>Loading vehicles from Supabase...</p>}

      {!loading && !error && vehicles.length === 0 && (
        <div style={s.emptyBox}>
          <p style={{ margin: 0 }}>
            No vehicles in your garages yet.
            {isOwner && ' Use "Add Vehicle" to register one.'}
          </p>
        </div>
      )}

      <div style={s.grid}>
        {vehicles.map((v) => (
          <div key={v.vehicle_id} style={{ ...s.card, opacity: v.archived_at ? 0.65 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
              <h2 style={s.cardTitle}>{v.display_label}</h2>
              {v.archived_at
                ? <span style={s.badgeGray}>archived</span>
                : <span style={v.usage_type === 'rental' ? s.badgeGreen : s.badge}>{v.usage_type}</span>}
            </div>
            <p style={s.row}>{v.model_year} {v.make} {v.model}</p>
            {v.Garage && <p style={s.row}>Garage: {v.Garage.name}</p>}
            <p style={s.row}>VIN: {v.vin || '--'}</p>
            <p style={s.row}>Plate: {v.license_plate || '--'}</p>
            <p style={s.row}>
              Estimated use: {v.estimated_daily_miles ? `${v.estimated_daily_miles} miles/day` : '--'}
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginTop: '0.9rem', flexWrap: 'wrap' }}>
              <Link to={`/vehicles/${v.vehicle_id}`} style={s.link}>View details &rarr;</Link>
              {isOwner && (
                <button
                  type="button"
                  style={v.archived_at ? s.buttonSecondary : s.buttonDanger}
                  disabled={busyId === v.vehicle_id}
                  onClick={() => toggleArchive(v)}
                >
                  {busyId === v.vehicle_id
                    ? 'Working...'
                    : (v.archived_at ? 'Restore' : 'Archive')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Vehicles;
