import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SealCheck } from "@phosphor-icons/react";

import { AuthShell } from "@/components/auth/AuthShell";

export default function Success() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reset = params.get("kind") === "reset";

  useEffect(() => {
    const t = window.setTimeout(() => navigate(reset ? "/sign-in" : "/dashboard"), 1600);
    return () => window.clearTimeout(t);
  }, [navigate, reset]);

  return (
    <AuthShell>
      <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-gradient-to-b from-brand-600 to-brand-400 text-white shadow-lg">
          <SealCheck size={40} weight="fill" />
        </span>
        <h1 className="mt-8 text-[32px] font-medium leading-[1.4] text-black">
          {reset ? "Reset Password Successfully" : "Sign In Successfully"}
        </h1>
        <p className="mt-3 text-[16px] text-ui-muted">
          {reset
            ? "Use your new password on the next sign-in."
            : "The assessment is ready — billed demand, residual, and the ranked bundle."}
        </p>
      </div>
    </AuthShell>
  );
}
