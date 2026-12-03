import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Vehicles from './pages/Vehicles';
import VehicleDetail from './pages/VehicleDetail';
import AddVehicle from './pages/AddVehicle';
import Mileage from './pages/Mileage';
import Maintenance from './pages/Maintenance';
import Service from './pages/Service';
import Shops from './pages/Shops';
import Expenses from './pages/Expenses';
import './App.css';

function App() {
  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/vehicles/add" element={<AddVehicle />} />
        <Route path="/vehicles/:id" element={<VehicleDetail />} />
        <Route path="/mileage" element={<Mileage />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/service" element={<Service />} />
        <Route path="/shops" element={<Shops />} />
        <Route path="/expenses" element={<Expenses />} />
      </Routes>
    </Router>
  );
}

export default App;
