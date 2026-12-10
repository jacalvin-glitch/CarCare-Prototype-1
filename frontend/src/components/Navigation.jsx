import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Every screen in the site map is reachable from here, so there are no dead
// ends. "Add Vehicle" only appears for owners - employees may log service and
// mileage but may not register or archive vehicles.
function Navigation() {
  const { user, role, isOwner, isSignedIn, signOut } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/vehicles', label: 'Vehicles' },
    { to: '/mileage', label: 'Mileage' },
    { to: '/maintenance', label: 'Maintenance & Service' },
    { to: '/shops', label: 'Shops' },
    { to: '/expenses', label: 'Expenses' }
  ];

  if (isOwner) links.push({ to: '/vehicles/add', label: 'Add Vehicle' });

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <Link to="/" style={logoLinkStyle}>
          <h1 style={logoStyle}>CarCare</h1>
        </Link>

        <ul style={menuStyle}>
          {links.map((l) => (
            <li key={l.to} style={menuItemStyle}>
              <NavLink
                to={l.to}
                end={l.end}
                style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div style={sessionStyle}>
          {isSignedIn ? (
            <>
              <span style={whoStyle}>
                {user?.display_name}
                <span style={roleBadgeStyle}>{role}</span>
              </span>
              <button
                type="button"
                style={sessionBtnStyle}
                onClick={() => { signOut(); navigate('/'); }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <span style={whoStyle}>
                <span style={anonBadgeStyle}>viewing as guest</span>
              </span>
              <Link to="/login" style={sessionBtnStyle}>Sign in</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const navStyle = {
  backgroundColor: '#2563eb',
  padding: '0.75rem 0',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};
const containerStyle = {
  maxWidth: '1280px',
  margin: '0 auto',
  padding: '0 1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '1rem',
  flexWrap: 'wrap'
};
const logoLinkStyle = { textDecoration: 'none' };
const logoStyle = { color: 'white', margin: 0, fontSize: '1.4rem' };
const menuStyle = {
  display: 'flex',
  listStyle: 'none',
  margin: 0,
  padding: 0,
  gap: '1.1rem',
  flexWrap: 'wrap'
};
const menuItemStyle = { margin: 0 };
const linkStyle = {
  color: 'rgba(255,255,255,0.88)',
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: 500,
  paddingBottom: '2px',
  borderBottom: '2px solid transparent'
};
const activeLinkStyle = {
  ...linkStyle,
  color: 'white',
  borderBottom: '2px solid white'
};
const sessionStyle = { display: 'flex', alignItems: 'center', gap: '0.6rem' };
const whoStyle = {
  color: 'white',
  fontSize: '0.9rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem'
};
const badgeBase = {
  fontSize: '0.7rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  padding: '0.15rem 0.45rem',
  borderRadius: '999px'
};
const roleBadgeStyle = { ...badgeBase, background: 'rgba(255,255,255,0.22)', color: 'white' };
const anonBadgeStyle = { ...badgeBase, background: 'rgba(255,255,255,0.18)', color: 'white' };
const sessionBtnStyle = {
  background: 'white',
  color: '#1d4ed8',
  border: 'none',
  borderRadius: '6px',
  padding: '0.4rem 0.8rem',
  fontSize: '0.9rem',
  fontWeight: 600,
  cursor: 'pointer',
  textDecoration: 'none',
  font: 'inherit'
};

export default Navigation;
