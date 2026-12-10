// HashRouter, not BrowserRouter, and deliberately.
//
// With BrowserRouter a static host must rewrite every unknown path to
// index.html, or loading /vehicles directly returns the host's 404 - which it
// did: https://preview-upjf--carcare-frontend.amplify.app/vehicles showed
// "Not Found". That rewrite is set in the Amplify console, and this AWS
// account's service control policy denies the Amplify API, so it cannot be
// configured from the CLI either.
//
// HashRouter puts the route after a '#', so the server only ever serves
// index.html and no path can 404. URLs read /#/vehicles instead of /vehicles.
// If the rewrite rule ever gets added (source /<*>, target /index.html,
// status 200), switch this import back to BrowserRouter and nothing else
// needs to change.
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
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
