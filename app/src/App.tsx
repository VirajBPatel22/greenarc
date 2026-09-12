import { Navigate, Route, Routes } from "react-router-dom";
import Kit from "@/routes/Kit";
import Dashboard from "@/routes/Dashboard";
import Placeholder from "@/routes/Placeholder";
import AssetRegister from "@/routes/AssetRegister";
import Trend from "@/routes/Trend";
import Reports from "@/routes/Reports";
import SettingsPage from "@/routes/Settings";
import PlantFlow from "@/routes/PlantFlow";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/asset-register" element={<AssetRegister />} />
      <Route path="/trend" element={<Trend />} />
      <Route path="/plant-flow" element={<PlantFlow />} />
      <Route path="/advisor" element={<Placeholder />} />
      <Route path="/action-plan" element={<Placeholder />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/help" element={<SettingsPage />} />
      <Route path="/kit" element={<Kit />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
