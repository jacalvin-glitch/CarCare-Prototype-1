import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { vehicles as mockVehicles } from '../data/mockData';
import { getVehicles } from '../api';
import { USE_API } from '../config';

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        if (USE_API) {
          const data = await getVehicles();
          setVehicles(data);
        } else {
          setVehicles(mockVehicles);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching vehicles:', err);
        setError('Failed to load vehicles. Using mock data.');
        setVehicles(mockVehicles);
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  if (loading) {
    return (
      <div style={pageStyle}>
        <h1 style={titleStyle}>Vehicles</h1>
        <p style={subtitleStyle}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Vehicles</h1>
        {error && <p style={errorStyle}>{error}</p>}
        <Link to="/vehicles/add" style={buttonStyle}>+ Add Vehicle</Link>
      </div>

      <div style={vehicleListStyle}>
        {vehicles.map((vehicle) => (
          <div key={vehicle.vehicle_id} style={cardStyle}>
            <h2 style={vehicleTitleStyle}>{vehicle.display_label}</h2>
            <p style={vehicleTextStyle}>
              {vehicle.make} {vehicle.model} ({vehicle.model_year})
            </p>
            <p style={vehicleTextStyle}>VIN: {vehicle.vin}</p>
            <p style={vehicleTextStyle}>License: {vehicle.license_plate}</p>
            <p style={vehicleTextStyle}>
              Type: <span style={badgeStyle}>{vehicle.usage_type}</span>
            </p>
            <p style={vehicleTextStyle}>
              Current Mileage: {vehicle.current_mileage?.toLocaleString() || 'N/A'} miles
            </p>
            <p style={vehicleTextStyle}>
              Daily Estimate: {vehicle.estimated_daily_miles} miles/day
            </p>
            <Link to={`/vehicles/${vehicle.vehicle_id}`} style={detailLinkStyle}>
              View Details →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

const pageStyle = {
  padding: '2rem',
  maxWidth: '1200px',
  margin: '0 auto'
};

const subtitleStyle = {
  fontSize: '1rem',
  color: '#64748b'
};

const errorStyle = {
  color: '#dc2626',
  backgroundColor: '#fee2e2',
  padding: '0.5rem 1rem',
  borderRadius: '4px',
  marginRight: '1rem'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '2rem'
};

const titleStyle = {
  fontSize: '2rem',
  margin: 0,
  color: '#1e293b'
};

const buttonStyle = {
  backgroundColor: '#2563eb',
  color: 'white',
  padding: '0.75rem 1.5rem',
  borderRadius: '6px',
  textDecoration: 'none',
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer'
};

const vehicleListStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '1.5rem'
};

const cardStyle = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const vehicleTitleStyle = {
  fontSize: '1.25rem',
  marginBottom: '0.5rem',
  color: '#1e293b',
  margin: 0
};

const vehicleTextStyle = {
  fontSize: '0.95rem',
  color: '#64748b',
  marginBottom: '0.25rem',
  margin: '0.25rem 0'
};

const badgeStyle = {
  backgroundColor: '#dbeafe',
  color: '#1e40af',
  padding: '0.25rem 0.5rem',
  borderRadius: '4px',
  fontSize: '0.85rem',
  fontWeight: '500'
};

const detailLinkStyle = {
  display: 'inline-block',
  marginTop: '1rem',
  color: '#2563eb',
  textDecoration: 'none',
  fontWeight: '500'
};

export default Vehicles;
