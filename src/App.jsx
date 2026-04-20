import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import PropertyPage from './pages/PropertyPage';

export default function App() {
  return (
    <HashRouter>
      <header className="app-header">
        <Link to="/" className="brand">
          <span className="brand-leaf">🌿</span> GreenHouse
        </Link>
        <nav className="header-nav">
          <Link to="/" className="nav-link">Catalog</Link>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/property/:id" element={<PropertyPage />} />
      </Routes>
    </HashRouter>
  );
}
