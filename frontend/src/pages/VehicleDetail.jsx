import { useParams, Link } from 'react-router-dom';
import { vehicles, mileageEntries, serviceRecords } from '../data/mockData';

function VehicleDetail() {
  const { id } = useParams();
  const vehicle = vehicles.find(v => v.vehicle_id === id);
  const vehicleMileage = mileageEntries.filter(m => m.vehicle_id === id);
  const vehicleServices = serviceRecords.filter(s => s.vehicle_id === id);

  if (!vehicle) {
    return (
      <div style={pageStyle}>
        <h1 style={titleStyle}>Vehicle Not Found</h1>
        <Link to="/vehicles" style={linkStyle}>← Back to Vehicles</Link>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Link to="/vehicles" style={backLinkStyle}>← Back to Vehicles</Link>

      <h1 style={titleStyle}>{vehicle.display_label}</h1>

      <div style={infoGridStyle}>
        <div style={infoCardStyle}>
          <h2 style={sectionTitleStyle}>Vehicle Information</h2>
          <p style={infoTextStyle}><strong>Make:</strong> {vehicle.make}</p>
          <p style={infoTextStyle}><strong>Model:</strong> {vehicle.model}</p>
          <p style={infoTextStyle}><strong>Year:</strong> {vehicle.model_year}</p>
          <p style={infoTextStyle}><strong>VIN:</strong> {vehicle.vin}</p>
          <p style={infoTextStyle}><strong>License Plate:</strong> {vehicle.license_plate}</p>
          <p style={infoTextStyle}>
            <strong>Type:</strong> <span style={badgeStyle}>{vehicle.usage_type}</span>
          </p>
          <p style={infoTextStyle}>
            <strong>Current Mileage:</strong> {vehicle.current_mileage?.toLocaleString() || 'N/A'} miles
          </p>
          <p style={infoTextStyle}>
            <strong>Daily Estimate:</strong> {vehicle.estimated_daily_miles} miles/day
          </p>
        </div>

        <div style={infoCardStyle}>
          <h2 style={sectionTitleStyle}>Recent Mileage Entries</h2>
          {vehicleMileage.length > 0 ? (
            vehicleMileage.map((entry) => (
              <div key={entry.mileage_entry_id} style={entryStyle}>
                <p style={entryTextStyle}>
                  <strong>{entry.odometer_miles.toLocaleString()} miles</strong>
                </p>
                <p style={entryDateStyle}>
                  {new Date(entry.observed_at).toLocaleDateString()}
                </p>
                <p style={entrySourceStyle}>Source: {entry.entry_source}</p>
                {entry.comment && <p style={entryCommentStyle}>Note: {entry.comment}</p>}
              </div>
            ))
          ) : (
            <p style={noDataStyle}>No mileage entries recorded</p>
          )}
        </div>

        <div style={infoCardStyle}>
          <h2 style={sectionTitleStyle}>Service History</h2>
          {vehicleServices.length > 0 ? (
            vehicleServices.map((service) => (
              <div key={service.service_record_id} style={entryStyle}>
                <p style={entryTextStyle}>
                  <strong>{service.shop_name}</strong>
                </p>
                <p style={entryDateStyle}>
                  {new Date(service.performed_on).toLocaleDateString()}
                </p>
                <p style={entryCostStyle}>
                  ${service.total_cost?.toFixed(2) || 'N/A'}
                </p>
                {service.notes && <p style={entryCommentStyle}>{service.notes}</p>}
              </div>
            ))
          ) : (
            <p style={noDataStyle}>No service records</p>
          )}
        </div>
      </div>

      <div style={actionButtonsStyle}>
        <Link to="/mileage" style={actionButtonStyle}>Record Mileage</Link>
        <Link to="/service" style={actionButtonStyle}>Log Service</Link>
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
  marginBottom: '2rem',
  color: '#1e293b'
};

const backLinkStyle = {
  display: 'inline-block',
  marginBottom: '1rem',
  color: '#2563eb',
  textDecoration: 'none',
  fontWeight: '500'
};

const linkStyle = {
  color: '#2563eb',
  textDecoration: 'none'
};

const infoGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem'
};

const infoCardStyle = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const sectionTitleStyle = {
  fontSize: '1.25rem',
  marginBottom: '1rem',
  color: '#1e293b',
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '0.5rem'
};

const infoTextStyle = {
  fontSize: '0.95rem',
  color: '#64748b',
  marginBottom: '0.5rem',
  margin: '0.5rem 0'
};

const badgeStyle = {
  backgroundColor: '#dbeafe',
  color: '#1e40af',
  padding: '0.25rem 0.5rem',
  borderRadius: '4px',
  fontSize: '0.85rem',
  fontWeight: '500'
};

const entryStyle = {
  padding: '0.75rem 0',
  borderBottom: '1px solid #e2e8f0'
};

const entryTextStyle = {
  fontSize: '1rem',
  color: '#1e293b',
  margin: '0 0 0.25rem 0'
};

const entryDateStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const entrySourceStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const entryCostStyle = {
  fontSize: '0.95rem',
  color: '#059669',
  fontWeight: '600',
  margin: '0.25rem 0'
};

const entryCommentStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  fontStyle: 'italic',
  margin: '0.25rem 0'
};

const noDataStyle = {
  color: '#64748b',
  fontStyle: 'italic'
};

const actionButtonsStyle = {
  display: 'flex',
  gap: '1rem',
  marginTop: '2rem'
};

const actionButtonStyle = {
  backgroundColor: '#2563eb',
  color: 'white',
  padding: '0.75rem 1.5rem',
  borderRadius: '6px',
  textDecoration: 'none',
  fontWeight: '500',
  border: 'none',
  cursor: 'pointer'
};

export default VehicleDetail;
