import { Navigate, useLocation } from "react-router-dom";

import { loadSession } from "@/data/session";

export function RequireSession({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (loadSession()) return children;
  return <Navigate to="/welcome" replace state={{ from: location.pathname }} />;
}

export function RedirectIfAuthed({ children }: { children: React.ReactNode }) {
  if (loadSession()) return <Navigate to="/dashboard" replace />;
  return children;
}
