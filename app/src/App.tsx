import { Navigate, Route, Routes } from "react-router-dom";

import Kit from "@/routes/Kit";
import Dashboard from "@/routes/Dashboard";
import AssetRegister from "@/routes/AssetRegister";
import Trend from "@/routes/Trend";
import Reports from "@/routes/Reports";
import SettingsPage from "@/routes/Settings";
import PlantFlow from "@/routes/PlantFlow";
import Advisor from "@/routes/Advisor";
import Help from "@/routes/Help";
import ActionPlan from "@/routes/ActionPlan";
import Welcome from "@/routes/auth/Welcome";
import SignIn from "@/routes/auth/SignIn";
import SignUp from "@/routes/auth/SignUp";
import Forgot from "@/routes/auth/Forgot";
import Verify from "@/routes/auth/Verify";
import Success from "@/routes/auth/Success";
import { RedirectIfAuthed, RequireSession } from "@/routes/auth/guards";

function Gate({ children }: { children: React.ReactNode }) {
  return <RequireSession>{children}</RequireSession>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/welcome" replace />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/sign-in" element={<RedirectIfAuthed><SignIn /></RedirectIfAuthed>} />
      <Route path="/sign-up" element={<RedirectIfAuthed><SignUp /></RedirectIfAuthed>} />
      <Route path="/forgot" element={<Forgot />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/success" element={<Success />} />

      <Route path="/dashboard" element={<Gate><Dashboard /></Gate>} />
      <Route path="/asset-register" element={<Gate><AssetRegister /></Gate>} />
      <Route path="/trend" element={<Gate><Trend /></Gate>} />
      <Route path="/plant-flow" element={<Gate><PlantFlow /></Gate>} />
      <Route path="/advisor" element={<Gate><Advisor /></Gate>} />
      <Route path="/action-plan" element={<Gate><ActionPlan /></Gate>} />
      <Route path="/reports" element={<Gate><Reports /></Gate>} />
      <Route path="/settings" element={<Gate><SettingsPage /></Gate>} />
      <Route path="/help" element={<Gate><Help /></Gate>} />
      <Route path="/kit" element={<Gate><Kit /></Gate>} />
      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  );
}
