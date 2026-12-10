import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navigation from './components/Navigation';
import ApiBanner from './components/ApiBanner';
import Home from './pages/Home';
import Login from './pages/Login';
import Vehicles from './pages/Vehicles';
import VehicleDetail from './pages/VehicleDetail';
import AddVehicle from './pages/AddVehicle';
import Mileage from './pages/Mileage';
import Maintenance from './pages/Maintenance';
import Service from './pages/Service';
import Shops from './pages/Shops';
import Expenses from './pages/Expenses';
import './App.css';

function NotFound() {
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ color: '#1e293b' }}>Page not found</h1>
      <p style={{ color: '#475569' }}>That route does not exist in the site map.</p>
      <Link to="/" style={{ color: '#2563eb', fontWeight: 500 }}>Back to Home</Link>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navigation />
        <ApiBanner />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/vehicles/add" element={<AddVehicle />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/mileage" element={<Mileage />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/service" element={<Service />} />
          <Route path="/shops" element={<Shops />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
