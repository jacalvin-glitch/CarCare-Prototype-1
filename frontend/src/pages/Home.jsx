import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getVehicles, getMaintenance } from '../api';
import { useAuth } from '../context/AuthContext';
import * as s from '../styles';

// Landing page. Public, so the deployed URL shows something useful without
// signing in, with a live summary once the API is reachable.
function Home() {
  const [vehicleCount, setVehicleCount] = useState(null);
  const [due, setDue] = useState(null);
  const { isSignedIn, user, role, garages } = useAuth();

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([getVehicles(), getMaintenance()]).then(([v, m]) => {
      if (cancelled) return;
      if (v.status === 'fulfilled' && Array.isArray(v.value)) setVehicleCount(v.value.length);
      if (m.status === 'fulfilled' && Array.isArray(m.value)) {
        setDue(m.value.filter((i) => i.status !== 'ok').length);
      }
    });
    return () => { cancelled = true; };
  }, [user?.user_id]);

  const screens = [
    { to: '/vehicles', name: 'Vehicles', text: 'Every vehicle in your garages, with identification and usage.' },
    { to: '/maintenance', name: 'Maintenance & Service', text: 'What is overdue or coming due, projected from real readings.' },
    { to: '/service', name: 'Service history', text: 'Completed work, and the form to log more.' },
    { to: '/mileage', name: 'Mileage', text: 'Odometer readings over time, by owner or employee.' },
    { to: '/shops', name: 'Shops', text: 'Local shops, ratings and quoted price ranges.' },
    { to: '/expenses', name: 'Expenses', text: 'Spend by vehicle and by service type.' }
  ];

  return (
    <div style={s.page}>
      <h1 style={{ ...s.title, fontSize: '2.2rem' }}>CarCare</h1>
      <p style={{ ...s.lede, fontSize: '1.05rem' }}>
        Track vehicle maintenance: register vehicles, log odometer readings and
        completed service, and see what is due next.
      </p>

      <div style={{ ...s.infoBox, marginTop: '1.5rem' }}>
        {isSignedIn
          ? (
            <>
              Signed in as <strong>{user?.display_name}</strong>, {s.withArticle(role)}.
              {garages.length > 0 && ` Garages: ${garages.map((g) => g.name).join(', ')}.`}
            </>
          )
          : (
            <>
              You are viewing as a guest and can browse everything read-only.{' '}
              <Link to="/login" style={s.link}>Sign in as a demo user</Link> to see
              role-scoped data and log work.
            </>
          )}
      </div>

      {(vehicleCount != null || due != null) && (
        <div style={{ ...s.grid, margin: '1.5rem 0 2rem' }}>
          <div style={s.card}>
            <h2 style={s.cardTitle}>Vehicles visible</h2>
            <p style={{ fontSize: '2rem', margin: 0, color: '#1e293b' }}>{vehicleCount ?? '--'}</p>
          </div>
          <div style={s.card}>
            <h2 style={s.cardTitle}>Needing attention</h2>
            <p style={{ fontSize: '2rem', margin: 0, color: due ? '#b91c1c' : '#166534' }}>{due ?? '--'}</p>
            <p style={s.muted}>overdue or due soon</p>
          </div>
        </div>
      )}

      <h2 style={{ ...s.cardTitle, fontSize: '1.3rem' }}>Screens</h2>
      <div style={s.grid}>
        {screens.map((sc) => (
          <Link key={sc.to} to={sc.to} style={{ ...s.card, textDecoration: 'none', display: 'block' }}>
            <h3 style={{ ...s.cardTitle, fontSize: '1.05rem' }}>{sc.name}</h3>
            <p style={{ ...s.row, margin: 0 }}>{sc.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;
