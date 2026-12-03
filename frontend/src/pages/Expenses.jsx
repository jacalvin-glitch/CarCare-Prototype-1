import { useState } from 'react';
import { expenses, vehicles, serviceRecords } from '../data/mockData';

function Expenses() {
  const [dateRange, setDateRange] = useState('all');
  const [selectedVehicle, setSelectedVehicle] = useState('all');

  const filteredExpenses = expenses.filter(expense => {
    if (selectedVehicle !== 'all' && expense.vehicle_id !== selectedVehicle) {
      return false;
    }
    // In a real app, you would filter by date range here
    return true;
  });

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.total_cost, 0);
  const totalServices = filteredExpenses.reduce((sum, exp) => sum + exp.service_count, 0);

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>Expense Reports</h1>
      <p style={subtitleStyle}>Review service costs by vehicle over time</p>

      {/* Summary Cards */}
      <div style={summaryGridStyle}>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>
            ${totalExpenses.toFixed(2)}
          </h2>
          <p style={summaryLabelStyle}>Total Expenses</p>
        </div>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>{totalServices}</h2>
          <p style={summaryLabelStyle}>Total Services</p>
        </div>
        <div style={summaryCardStyle}>
          <h2 style={summaryNumberStyle}>
            ${totalServices > 0 ? (totalExpenses / totalServices).toFixed(2) : '0.00'}
          </h2>
          <p style={summaryLabelStyle}>Average Cost per Service</p>
        </div>
      </div>

      {/* Filters */}
      <div style={filtersStyle}>
        <div style={filterGroupStyle}>
          <label style={labelStyle}>Vehicle:</label>
          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            style={selectStyle}
          >
            <option value="all">All Vehicles</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.vehicle_id} value={vehicle.vehicle_id}>
                {vehicle.display_label}
              </option>
            ))}
          </select>
        </div>

        <div style={filterGroupStyle}>
          <label style={labelStyle}>Date Range:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={selectStyle}
          >
            <option value="all">All Time</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
          </select>
        </div>
      </div>

      {/* Expense Table */}
      <div style={tableContainerStyle}>
        <h2 style={sectionTitleStyle}>Expenses by Vehicle</h2>

        {filteredExpenses.length > 0 ? (
          <table style={tableStyle}>
            <thead>
              <tr style={tableHeaderStyle}>
                <th style={tableCellStyle}>Vehicle</th>
                <th style={tableCellStyle}>Service Count</th>
                <th style={tableCellStyle}>Total Cost</th>
                <th style={tableCellStyle}>Average Cost</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => (
                <tr key={expense.vehicle_id} style={tableRowStyle}>
                  <td style={tableCellStyle}>
                    <strong>{expense.vehicle_label}</strong>
                  </td>
                  <td style={tableCellStyle}>{expense.service_count}</td>
                  <td style={tableCellStyle}>
                    <span style={costStyle}>${expense.total_cost.toFixed(2)}</span>
                  </td>
                  <td style={tableCellStyle}>
                    ${(expense.total_cost / expense.service_count).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={noDataStyle}>
            <p>No expense data available for the selected filters.</p>
          </div>
        )}
      </div>

      {/* Recent Service Records */}
      <div style={recentSectionStyle}>
        <h2 style={sectionTitleStyle}>Recent Service Records</h2>

        {serviceRecords.length > 0 ? (
          <div style={recordsListStyle}>
            {serviceRecords.map((record) => {
              const vehicle = vehicles.find(v => v.vehicle_id === record.vehicle_id);
              return (
                <div key={record.service_record_id} style={recordCardStyle}>
                  <div style={recordHeaderStyle}>
                    <div>
                      <strong style={shopNameStyle}>{record.shop_name}</strong>
                      <p style={vehicleNameStyle}>{vehicle?.display_label || 'Unknown'}</p>
                    </div>
                    <div style={dateCostStyle}>
                      <p style={dateStyle}>
                        {new Date(record.performed_on).toLocaleDateString()}
                      </p>
                      <p style={costStyle}>
                        ${record.total_cost?.toFixed(2) || 'N/A'}
                      </p>
                    </div>
                  </div>
                  {record.odometer_miles && (
                    <p style={mileageStyle}>
                      Mileage: {record.odometer_miles.toLocaleString()}
                    </p>
                  )}
                  {record.notes && <p style={notesStyle}>{record.notes}</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <p style={noDataStyle}>No service records found</p>
        )}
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
  fontSize: '2.5rem',
  fontWeight: '700',
  margin: '0 0 0.5rem 0',
  color: '#2563eb'
};

const summaryLabelStyle = {
  fontSize: '1rem',
  color: '#64748b',
  margin: 0
};

const filtersStyle = {
  display: 'flex',
  gap: '2rem',
  marginBottom: '2rem',
  flexWrap: 'wrap'
};

const filterGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem'
};

const labelStyle = {
  fontSize: '0.9rem',
  fontWeight: '500',
  color: '#374151'
};

const selectStyle = {
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '1rem',
  minWidth: '200px'
};

const tableContainerStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0',
  marginBottom: '2rem'
};

const sectionTitleStyle = {
  fontSize: '1.5rem',
  marginBottom: '1rem',
  color: '#1e293b',
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '0.5rem'
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse'
};

const tableHeaderStyle = {
  backgroundColor: '#f8fafc',
  borderBottom: '2px solid #e2e8f0'
};

const tableCellStyle = {
  padding: '1rem',
  textAlign: 'left',
  borderBottom: '1px solid #e2e8f0',
  fontSize: '0.95rem',
  color: '#374151'
};

const tableRowStyle = {
  borderBottom: '1px solid #e2e8f0'
};

const costStyle = {
  fontWeight: '600',
  color: '#059669'
};

const noDataStyle = {
  color: '#64748b',
  fontStyle: 'italic',
  textAlign: 'center',
  padding: '2rem'
};

const recentSectionStyle = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e2e8f0'
};

const recordsListStyle = {
  maxHeight: '400px',
  overflowY: 'auto'
};

const recordCardStyle = {
  padding: '1rem',
  borderBottom: '1px solid #e2e8f0',
  marginBottom: '0.5rem'
};

const recordHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: '0.5rem'
};

const shopNameStyle = {
  fontSize: '1rem',
  color: '#1e293b',
  display: 'block',
  marginBottom: '0.25rem'
};

const vehicleNameStyle = {
  fontSize: '0.9rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const dateCostStyle = {
  textAlign: 'right'
};

const dateStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const mileageStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  margin: '0.25rem 0'
};

const notesStyle = {
  fontSize: '0.85rem',
  color: '#64748b',
  fontStyle: 'italic',
  margin: '0.25rem 0'
};

export default Expenses;
