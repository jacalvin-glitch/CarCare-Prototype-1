import { vehicles, maintenanceRules } from '../data/mockData';

function Maintenance() {
  // Group rules by status
  const upcomingRules = maintenanceRules.filter(r => r.status === 'upcoming');
  const dueRules = maintenanceRules.filter(r => r.status === 'due');
  const overdueRules = maintenanceRules.filter(r => r.status === 'overdue');

  const getStatusBadge = (status) => {
    const styles = {
      upcoming: { backgroundColor: '#dbeafe', color: '#1e40af' },
      due: { backgroundColor: '#fef3c7', color: '#92400e' },
      overdue: { backgroundColor: '#fee2e2', color: '#991b1b' }
    };
    return styles[status] || styles.upcoming;
  };

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Maintenance Reminders</h1>
      <p style={subtitleStyle}>Track upcoming, due, and overdue maintenance tasks</p>

      {/* Summary Cards */}
      <div style={summaryGridStyle}>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>{upcomingRules.length}</h2>
          <p style={summaryLabelStyle}>Upcoming</p>
        </div>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>{dueRules.length}</h2>
          <p style={summaryLabelStyle}>Due</p>
        </div>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>{overdueRules.length}</h2>
          <p style={summaryLabelStyle}>Overdue</p>
        </div>
      </div>

      {/* Upcoming Section */}
      {upcomingRules.length > 0 && (
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Upcoming Maintenance</h2>
          {upcomingRules.map((rule) => {
            const vehicle = vehicles.find(v => v.vehicle_id === rule.vehicle_id);
            return (
              <div key={rule.maintenance_rule_id} style={ruleCardStyle}>
                <div style={ruleHeaderStyle}>
                  <h3 style={ruleTitleStyle}>{rule.service_type}</h3>
                  <span style={{ ...badgeStyle, ...getStatusBadge('upcoming') }}>
                    Upcoming
                  </span>
                </div>
                <p style={vehicleStyle}>{vehicle?.display_label || 'Unknown Vehicle'}</p>
                <div style={detailsStyle}>
                  <p style={detailStyle}>
                    <strong>Due Date:</strong> {rule.due_date}
                  </p>
                  <p style={detailStyle}>
                    <strong>Due Mileage:</strong> {rule.due_miles?.toLocaleString() || 'N/A'} miles
                  </p>
                  <p style={detailStyle}>
                    <strong>Interval:</strong> Every {rule.interval_miles?.toLocaleString() || 'N/A'} miles
                    or {rule.interval_months || 'N/A'} months
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Due Section */}
      {dueRules.length > 0 && (
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Due Now</h2>
          {dueRules.map((rule) => {
            const vehicle = vehicles.find(v => v.vehicle_id === rule.vehicle_id);
            return (
              <div key={rule.maintenance_rule_id} style={ruleCardStyle}>
                <div style={ruleHeaderStyle}>
                  <h3 style={ruleTitleStyle}>{rule.service_type}</h3>
                  <span style={{ ...badgeStyle, ...getStatusBadge('due') }}>
                    Due
                  </span>
                </div>
                <p style={vehicleStyle}>{vehicle?.display_label || 'Unknown Vehicle'}</p>
                <div style={detailsStyle}>
                  <p style={detailStyle}>
                    <strong>Due Date:</strong> {rule.due_date}
                  </p>
                  <p style={detailStyle}>
                    <strong>Due Mileage:</strong> {rule.due_miles?.toLocaleString() || 'N/A'} miles
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Overdue Section */}
      {overdueRules.length > 0 && (
        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Overdue</h2>
          {overdueRules.map((rule) => {
            const vehicle = vehicles.find(v => v.vehicle_id === rule.vehicle_id);
            return (
              <div key={rule.maintenance_rule_id} style={ruleCardStyle}>
                <div style={ruleHeaderStyle}>
                  <h3 style={ruleTitleStyle}>{rule.service_type}</h3>
                  <span style={{ ...badgeStyle, ...getStatusBadge('overdue') }}>
                    Overdue
                  </span>
                </div>
                <p style={vehicleStyle}>{vehicle?.display_label || 'Unknown Vehicle'}</p>
                <div style={detailsStyle}>
                  <p style={detailStyle}>
                    <strong>Was Due:</strong> {rule.due_date}
                  </p>
                  <p style={detailStyle}>
                    <strong>Due Mileage:</strong> {rule.due_miles?.toLocaleString() || 'N/A'} miles
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {maintenanceRules.length === 0 && (
        <div style={noDataStyle}>
          <p>No maintenance rules configured. Add maintenance rules to your vehicles to see reminders.</p>
        </div>
      )}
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
  fontSize: '1rem',
  color: '#64748b',
  marginBottom: '2rem'
};

const summaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '1.5rem',
  marginBottom: '2rem'
};

const summaryCardStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
  textAlign: 'center'
};

const summaryNumberStyle = {
  fontSize: '3rem',
  fontWeight: '700',
  margin: '0 0 0.5rem 0',
  color: '#2563eb'
};

const summaryLabelStyle = {
  fontSize: '1rem',
  color: '#64748b',
  margin: 0
};

const sectionStyle = {
  marginBottom: '2rem'
};

const sectionTitleStyle = {
  fontSize: '1.5rem',
  marginBottom: '1rem',
  color: '#1e293b',
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '0.5rem'
};

const ruleCardStyle = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
  marginBottom: '1rem'
};

const ruleHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '0.75rem'
};

const ruleTitleStyle = {
  fontSize: '1.25rem',
  margin: 0,
  color: '#1e293b'
};

const badgeStyle = {
  padding: '0.25rem 0.75rem',
  borderRadius: '9999px',
  fontSize: '0.85rem',
  fontWeight: '600',
  textTransform: 'uppercase'
};

const vehicleStyle = {
  fontSize: '1rem',
  color: '#64748b',
  marginBottom: '0.75rem',
  margin: '0 0 0.75rem 0'
};

const detailsStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '0.5rem'
};

const detailStyle = {
  fontSize: '0.95rem',
  color: '#374151',
  margin: '0.25rem 0'
};

const noDataStyle = {
  backgroundColor: 'white',
  padding: '3rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
  textAlign: 'center',
  color: '#64748b'
};

export default Maintenance;
