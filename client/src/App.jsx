import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import DestinationDetailPage from './pages/DestinationDetailPage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import AdvisoriesPage from './pages/AdvisoriesPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<ExplorePage />} />
              <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/advisories" element={<AdvisoriesPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
