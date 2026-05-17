import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import ClientesPage from './pages/ClientesPage';
import MascotasPage from './pages/MascotasPage';
import CitasPage from './pages/CitasPage';
import HistorialPage from './pages/HistorialPage';
import FacturasPage from './pages/FacturasPage';
import './App.css';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <span className="navbar-brand">🐾 VetSOA</span>
          <ul className="nav-links">
            <li><NavLink to="/clientes" className={({ isActive }) => isActive ? 'active' : ''}>Clientes</NavLink></li>
            <li><NavLink to="/mascotas" className={({ isActive }) => isActive ? 'active' : ''}>Mascotas</NavLink></li>
            <li><NavLink to="/citas" className={({ isActive }) => isActive ? 'active' : ''}>Citas</NavLink></li>
            <li><NavLink to="/historial" className={({ isActive }) => isActive ? 'active' : ''}>Historial</NavLink></li>
            <li><NavLink to="/facturas" className={({ isActive }) => isActive ? 'active' : ''}>Facturas</NavLink></li>
          </ul>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<ClientesPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/mascotas" element={<MascotasPage />} />
            <Route path="/citas" element={<CitasPage />} />
            <Route path="/historial" element={<HistorialPage />} />
            <Route path="/facturas" element={<FacturasPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
