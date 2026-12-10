import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsers } from '../api';
import { useAuth } from '../context/AuthContext';

// Simulated login, as the Level 3 spec allows: pick a demo user, no password.
// The id is sent to the API, which resolves the role and scopes all data
// server-side - so this picker cannot grant access the account doesn't have.
function Login() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user: currentUser, signIn, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    getUsers()
      .then((data) => { if (!cancelled) { setUsers(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const choose = (u) => {
    signIn({ user_id: u.user_id, display_name: u.display_name, email: u.email });
    navigate('/vehicles');
  };

  return (
    <div style={page}>
      <h1 style={title}>Sign in</h1>
      <p style={lede}>
        Choose a demo account. Each one sees a different slice of the data, and
        owners and employees get different controls.
      </p>

      {currentUser && (
        <div style={currentBox}>
          Signed in as <strong>{currentUser.display_name}</strong>
          <button type="button" style={signOutBtn} onClick={() => { signOut(); navigate('/'); }}>
            Sign out
          </button>
        </div>
      )}

      {loading && <p style={muted}>Loading accounts...</p>}

      {error && (
        <div style={errorBox}>
          <strong>Could not load demo accounts.</strong>
          <p style={{ margin: '0.5rem 0 0' }}>{error}</p>
        </div>
      )}

      <div style={grid}>
        {users.map((u) => (
          <button key={u.user_id} type="button" style={card} onClick={() => choose(u)}>
            <div style={cardHead}>
              <span style={name}>{u.display_name}</span>
              <span style={u.role === 'owner' ? ownerBadge : employeeBadge}>{u.role}</span>
            </div>
            <div style={email}>{u.email}</div>
            <ul style={garageList}>
              {u.garages.length === 0 && <li style={garageItem}>No garage membership</li>}
              {u.garages.map((g) => (
                <li key={g.garage_id} style={garageItem}>
                  {g.name} <span style={muted}>({g.role})</span>
                </li>
              ))}
            </ul>
            <span style={cta}>Sign in as {u.display_name.split(' ')[0]} &rarr;</span>
          </button>
        ))}
      </div>

      <p style={footnote}>
        Viewing the app does not require signing in. Anonymous visitors see the
        full public demo data set but cannot add or change anything.
      </p>
    </div>
  );
}

const page = { padding: '2rem', maxWidth: '1000px', margin: '0 auto' };
const title = { fontSize: '2rem', margin: 0, color: '#1e293b' };
const lede = { color: '#475569', marginTop: '0.5rem', maxWidth: '60ch' };
const muted = { color: '#64748b', fontSize: '0.9rem' };
const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
  gap: '1rem',
  marginTop: '1.5rem'
};
const card = {
  textAlign: 'left',
  background: 'white',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '1.25rem',
  cursor: 'pointer',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  font: 'inherit'
};
const cardHead = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' };
const name = { fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' };
const badgeBase = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  padding: '0.2rem 0.5rem',
  borderRadius: '999px'
};
const ownerBadge = { ...badgeBase, background: '#dbeafe', color: '#1e40af' };
const employeeBadge = { ...badgeBase, background: '#dcfce7', color: '#166534' };
const email = { color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' };
const garageList = { listStyle: 'none', padding: 0, margin: '0.75rem 0 0' };
const garageItem = { fontSize: '0.9rem', color: '#334155', padding: '0.15rem 0' };
const cta = { display: 'inline-block', marginTop: '0.75rem', color: '#2563eb', fontWeight: 500, fontSize: '0.9rem' };
const currentBox = {
  marginTop: '1rem',
  padding: '0.75rem 1rem',
  background: '#f1f5f9',
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  gap: '1rem'
};
const signOutBtn = {
  background: 'white',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '0.35rem 0.75rem',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: '0.9rem'
};
const errorBox = {
  marginTop: '1rem',
  padding: '1rem',
  background: '#fef2f2',
  border: '1px solid #fecaca',
  borderRadius: '6px',
  color: '#991b1b'
};
const footnote = { marginTop: '2rem', color: '#64748b', fontSize: '0.9rem', maxWidth: '65ch' };

export default Login;
