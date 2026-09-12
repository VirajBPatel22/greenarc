import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { BrandMark } from "@/components/auth/AuthShell";
import { loadSession } from "@/data/session";

/** Figma 20116:918 — centred mark, then the sign-in split. */
export default function Welcome() {
  const navigate = useNavigate();

  useEffect(() => {
    if (loadSession()) {
      navigate("/dashboard", { replace: true });
      return;
    }
    const t = window.setTimeout(() => navigate("/sign-in"), 1400);
    return () => window.clearTimeout(t);
  }, [navigate]);

  return (
    <button
      type="button"
      className="grid min-h-screen w-full place-items-center bg-white"
      onClick={() => navigate("/sign-in")}
    >
      <BrandMark size="splash" linked={false} />
    </button>
  );
}
