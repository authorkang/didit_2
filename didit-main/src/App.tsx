import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './layout/AppShell';
import Home from './pages/Home';
import Calendar from './pages/Calendar';
import GoalModePage from './pages/goals/GoalMode';
import YearlyGoalsPage from './pages/goals/YearlyGoals';
import MonthlyGoalsPage from './pages/goals/MonthlyGoals';
import WeeklyGoalsPage from './pages/goals/WeeklyGoals';
import ReviewSelect from './pages/review/ReviewSelect';
import TotalSettlement from './pages/review/TotalSettlement';
import WeeklySettlement from './pages/review/WeeklySettlement';
import MonthlySettlement from './pages/review/MonthlySettlement';
import AnnualTotalSettlement from './pages/review/AnnualTotalSettlement';
import ReviewAll from './pages/review/ReviewAll';

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/goals" element={<GoalModePage />} />
          <Route path="/goals/yearly" element={<YearlyGoalsPage />} />
          <Route path="/goals/monthly" element={<MonthlyGoalsPage />} />
          <Route path="/goals/weekly" element={<WeeklyGoalsPage />} />
          <Route path="/review/select" element={<ReviewSelect />} />
          <Route path="/review/total" element={<TotalSettlement />} />
          <Route path="/review/weekly" element={<WeeklySettlement />} />
          <Route path="/review/monthly" element={<MonthlySettlement />} />
          <Route path="/review/total-settlement" element={<AnnualTotalSettlement />} />
          <Route path="/review/all" element={<ReviewAll />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;

