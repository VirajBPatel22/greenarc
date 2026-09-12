import { Navigate, Route, Routes } from "react-router-dom";

import { Shell } from "@/components/layout/Shell";
import Kit from "@/routes/Kit";
import Overview from "@/routes/Overview";
import Compare from "@/routes/Compare";
import Placeholder from "@/routes/Placeholder";
import SidebarCheck from "@/routes/SidebarCheck";
import TopbarCheck from "@/routes/TopbarCheck";
import MetricsCheck from "@/routes/MetricsCheck";
import Specimen from "@/new/Specimen";
import States from "@/new/ui/States";
import { AppShell } from "@/new/shell/AppShell";
import NewPending from "@/new/shell/Pending";
import NewOverview from "@/new/screens/Overview";

const SOON = ["/assets", "/trend", "/plant", "/advisor", "/actions", "/report", "/settings"];

export default function App() {
  return (
    <Routes>
      {/* Component acceptance: built sidebar beside the Figma render, 1:1. */}
      <Route path="/check/sidebar" element={<SidebarCheck />} />
      <Route path="/check/topbar" element={<TopbarCheck />} />
      <Route path="/check/metrics" element={<MetricsCheck />} />

      {/* The rebuild, on the locked system in design.md. Own shell, no Shell. */}
      <Route path="/new" element={<Specimen />} />
      <Route path="/new/states" element={<States />} />

      {/* The rebuilt shell. Every nav route resolves; none is a blank pane. */}
      <Route path="/new/app" element={<AppShell />}>
        <Route index element={<NewOverview />} />
        {["assets", "trend", "plant", "advisor", "actions", "report", "settings"]
          .map((p) => <Route key={p} path={p} element={<NewPending />} />)}
        <Route path="*" element={<NewPending />} />
      </Route>
      <Route element={<Shell />}>
        <Route path="/" element={<Overview />} />
        <Route path="/kit" element={<Kit />} />
        <Route path="/compare" element={<Compare />} />
        {SOON.map((to) => (
          <Route key={to} path={to} element={<Placeholder to={to} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
