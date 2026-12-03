import { Link } from 'react-router-dom';

function Navigation() {
  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <h1 style={logoStyle}>CarCare</h1>
        <ul style={menuStyle}>
          <li style={menuItemStyle}>
            <Link to="/" style={linkStyle}>Home</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/vehicles" style={linkStyle}>Vehicles</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/mileage" style={linkStyle}>Mileage</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/maintenance" style={linkStyle}>Maintenance</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/service" style={linkStyle}>Service</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/shops" style={linkStyle}>Shops</Link>
          </li>
          <li style={menuItemStyle}>
            <Link to="/expenses" style={linkStyle}>Expenses</Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

const navStyle = {
  backgroundColor: '#2563eb',
  padding: '1rem 0',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};

const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const logoStyle = {
  color: 'white',
  margin: 0,
  fontSize: '1.5rem'
};

const menuStyle = {
  display: 'flex',
  listStyle: 'none',
  margin: 0,
  padding: 0,
  gap: '1.5rem'
};

const menuItemStyle = {
  margin: 0
};

const linkStyle = {
  color: 'white',
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: '500'
};

export default Navigation;
