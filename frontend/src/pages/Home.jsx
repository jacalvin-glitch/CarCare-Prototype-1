import { Link } from 'react-router-dom';

function Home() {
  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Home Dashboard</h1>
      <p style={subtitleStyle}>Quick access to common tasks</p>

      <div style={gridStyle}>
        <Link to="/vehicles" style={cardStyle}>
          <h2 style={cardTitleStyle}>🚗 Vehicles</h2>
          <p style={cardTextStyle}>View and manage your vehicles</p>
        </Link>

        <Link to="/mileage" style={cardStyle}>
          <h2 style={cardTitleStyle}>📊 Mileage</h2>
          <p style={cardTextStyle}>Record odometer readings</p>
        </Link>

        <Link to="/maintenance" style={cardStyle}>
          <h2 style={cardTitleStyle}>🔧 Maintenance</h2>
          <p style={cardTextStyle}>View upcoming maintenance tasks</p>
        </Link>

        <Link to="/service" style={cardStyle}>
          <h2 style={cardTitleStyle}>📝 Service</h2>
          <p style={cardTextStyle}>Log service visits and receipts</p>
        </Link>

        <Link to="/shops" style={cardStyle}>
          <h2 style={cardTitleStyle}>🔍 Shops</h2>
          <p style={cardTextStyle}>Find and compare service shops</p>
        </Link>

        <Link to="/expenses" style={cardStyle}>
          <h2 style={cardTitleStyle}>💰 Expenses</h2>
          <p style={cardTextStyle}>Review service costs by vehicle</p>
        </Link>
      </div>
    </div>
  );
}

const pageStyle = {
  padding: '2rem',
  maxWidth: '1200px',
  margin: '0 auto'
};

const titleStyle = {
  fontSize: '2rem',
  marginBottom: '0.5rem',
  color: '#1e293b'
};

const subtitleStyle = {
  fontSize: '1.1rem',
  color: '#64748b',
  marginBottom: '2rem'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: '1.5rem',
  marginTop: '2rem'
};

const cardStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textDecoration: 'none',
  transition: 'transform 0.2s, box-shadow 0.2s',
  border: '1px solid #e2e8f0'
};

const cardTitleStyle = {
  fontSize: '1.5rem',
  marginBottom: '0.5rem',
  color: '#1e293b',
  margin: 0
};

const cardTextStyle = {
  fontSize: '1rem',
  color: '#64748b',
  margin: 0
};

export default Home;
