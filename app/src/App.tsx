import { Navigate, Route, Routes } from "react-router-dom";
import Kit from "@/routes/Kit";
import Dashboard from "@/routes/Dashboard";
import Placeholder from "@/routes/Placeholder";
import AssetRegister from "@/routes/AssetRegister";
import Trend from "@/routes/Trend";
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
      <Route path="/reports" element={<Placeholder />} />
      <Route path="/settings" element={<Placeholder />} />
      <Route path="/help" element={<Placeholder />} />
      <Route path="/kit" element={<Kit />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
