import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AuthShell } from "@/components/auth/AuthShell";
import {
  AccountPicker, AuthField, AuthFoot, PasswordInput, PrimaryAuthButton,
} from "@/components/auth/fields";
import {
  DEMO_PASSWORD, accounts, applySessionToProfile, findAccount, signIn,
} from "@/data/session";
import type { Employee } from "@/data/workspace";

export default function SignIn() {
  const navigate = useNavigate();
  const roster = accounts();
  const [account, setAccount] = useState<Employee | null>(roster[0] ?? null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter((e) =>
      `${e.name} ${e.employeeId} ${e.position}`.toLowerCase().includes(q),
    );
  }, [query, roster]);

  const submit = () => {
    const picked = account ?? findAccount(query);
    if (!picked) {
      setError("No operator matches that ID.");
      return;
    }
    if (!signIn(picked, password)) {
      setError("Incorrect password. Please try again");
      return;
    }
    applySessionToProfile(picked);
    navigate("/success?kind=signin");
  };

  return (
    <AuthShell>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
      >
        <div>
          <h1 className="text-[32px] font-medium leading-[1.4] text-black">Welcome Back!</h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-ui-muted">
            Sign in to open the assessment for this facility — billed demand, residual, and the ranked bundle.
          </p>
        </div>
        <AccountPicker
          account={account}
          query={query}
          onQuery={(v) => { setQuery(v); setAccount(null); setOpen(true); setError(""); }}
          open={open}
          onOpen={setOpen}
          rows={rows}
          onPick={(row) => { setAccount(row); setQuery(""); setOpen(false); setError(""); }}
        />
        <div className="flex flex-col gap-3">
          <AuthField label="Enter Password" error={error}>
            <PasswordInput value={password} onChange={(v) => { setPassword(v); setError(""); }} />
          </AuthField>
          <Link to="/forgot" className="self-end text-[16px] font-medium tracking-[-0.02em] text-ui-muted">
            Forgot Password?
          </Link>
        </div>
        <PrimaryAuthButton htmlType="submit">Sign In</PrimaryAuthButton>
        <AuthFoot prompt="Didn't have an account?" action="Sign Up" to="/sign-up" />
        <p className="text-center text-[12px] text-ui-muted">
          Demo · {roster[0]?.employeeId ?? "GA-001"} / {DEMO_PASSWORD}
        </p>
      </form>
    </AuthShell>
  );
}
