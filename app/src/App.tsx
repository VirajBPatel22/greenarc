import { Navigate, Route, Routes } from "react-router-dom";
import Kit from "@/routes/Kit";

export default function App() {
  return (
    <Routes>
      <Route path="/kit" element={<Kit />} />
      <Route path="*" element={<Navigate to="/kit" replace />} />
    </Routes>
  );
}
