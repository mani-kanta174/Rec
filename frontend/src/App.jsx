import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layout/DashboardLayout';
import CandidateDiscovery from './pages/CandidateDiscovery';
import AIInterview from './pages/AIInterview';
import RankingSelection from './pages/RankingSelection';

function App() {
  return (
    <Routes>
      {/* Public Candidate Route */}
      <Route path="/LiveInterview" element={<AIInterview />} />

      {/* Admin Dashboard Routes */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/discovery" replace />} />
        <Route path="discovery" element={<CandidateDiscovery />} />
        <Route path="ranking" element={<RankingSelection />} />
      </Route>
    </Routes>
  );
}

export default App;
