import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { LiquidDefs } from "./components/LiquidDefs";
import { RequireAuth, RequireOnboarded, RequireRole } from "./components/Guards";
import { pageCopy } from "./data/siteContent";
import { isConfigured } from "./lib/supabase";
import Ask from "./pages/Ask";
import AuthCallback from "./pages/AuthCallback";
import EvaluatorDashboard from "./pages/EvaluatorDashboard";
import Feed from "./pages/Feed";
import Home from "./pages/home/Home";
import KineticLab from "./pages/KineticLab";
import Quizzes from "./pages/Quizzes";
import StaffLogin from "./pages/StaffLogin";
import { EvalLayout } from "./components/EvalLayout";
import Settings from "./pages/Settings";
import Leaderboard from "./pages/Leaderboard";
import Legal from "./pages/Legal";
import Login from "./pages/Login";
import Materials from "./pages/Materials";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";
import QuestionPage from "./pages/QuestionPage";

function SetupNeeded() {
  return (
    <div className="container page center-text">
      <h1>{pageCopy.common.setupTitle}</h1>
      <p className="muted">{pageCopy.common.setupBody}</p>
    </div>
  );
}

export default function App() {
  if (!isConfigured) return <SetupNeeded />;
  return (
    <>
    <LiquidDefs />
    <Routes>
      <Route path="/staff" element={<StaffLogin />} />
      <Route path="/evaluator-dashboard" element={<RequireRole roles={["faculty", "evaluator"]}><EvalLayout /></RequireRole>}>
        <Route index element={<EvaluatorDashboard />} />
        <Route path="quizzes" element={<Quizzes manage />} />
        <Route path="materials" element={<Materials />} />
      </Route>
      <Route path="/preview" element={<Home />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Feed />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/q/:id" element={<QuestionPage />} />
        <Route path="/materials" element={<Materials />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/u/:id" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />
        <Route path="/ask" element={<RequireOnboarded><Ask /></RequireOnboarded>} />
        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/kinetic-lab" element={<KineticLab />} />
        <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="/terms" element={<Legal kind="terms" />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </>
  );
}
