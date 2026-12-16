import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import Celebrations from '@/components/Celebrations';
import Play from './pages/Play';
import Discover from './pages/Discover';
import DiscoverStage from './pages/DiscoverStage';
import Practice from './pages/Practice';
import PracticeRound from './pages/PracticeRound';
import PlacementGame from './pages/PlacementGame';
import OlderThanGame from './pages/OlderThanGame';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

// Adressen aus der Zeit vor dem Umbau (Lesezeichen)
const OLD_PATHS = {
  '/timeline/scroll': '/entdecken?ansicht=massstab',
  '/knowledge/*': '/entdecken',
  '/milestones/*': '/entdecken',
  '/creatures/*': '/entdecken',
  '/learn/*': '/entdecken',
  '/training': '/ueben',
  '/erfolge': '/profil',
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Celebrations />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Play />} />
            <Route path="/entdecken" element={<Discover />} />
            <Route path="/entdecken/:stageId" element={<DiscoverStage />} />
            <Route path="/ueben" element={<Practice />} />
          </Route>
          <Route path="/ueben/runde" element={<PracticeRound />} />
          <Route path="/spiel/aelter" element={<OlderThanGame />} />
          <Route path="/spiel/:gameId" element={<PlacementGame />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/einstellungen" element={<Settings />} />
          {Object.entries(OLD_PATHS).map(([path, to]) => <Route key={path} path={path} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
