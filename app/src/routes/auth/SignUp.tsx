import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthShell } from "@/components/auth/AuthShell";
import {
  AccountPicker, AuthField, AuthFoot, AuthInput, PasswordInput, PrimaryAuthButton,
} from "@/components/auth/fields";
import {
  accounts, applySessionToProfile, findAccount, saveSession, setPassword,
} from "@/data/session";
import { saveEmployees } from "@/api/workspace";
import type { Employee } from "@/data/workspace";

export default function SignUp() {
  const navigate = useNavigate();
  const roster = accounts();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<Employee | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [password, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [denied, setDenied] = useState("");
  const [mismatch, setMismatch] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter((e) =>
      `${e.name} ${e.employeeId} ${e.position}`.toLowerCase().includes(q),
    );
  }, [query, roster]);

  const submit = () => {
    setDenied("");
    setMismatch("");
    const typed = query.trim();
    const picked = account ?? findAccount(typed);
    if (!picked) {
      setDenied("Access denied. The Employee ID you entered is not authorized");
      return;
    }
    if (password.length < 6) {
      setMismatch("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setMismatch("Passwords do not match.");
      return;
    }
    setPassword(picked.employeeId, password);
    if (name.trim()) {
      saveEmployees(roster.map((e) => (e.id === picked.id ? { ...e, name: name.trim() } : e)));
    }
    applySessionToProfile({ ...picked, name: name.trim() || picked.name });
    saveSession({
      employeeId: picked.employeeId,
      name: name.trim() || picked.name,
      email: email.trim() || `${picked.employeeId.toLowerCase()}@greenarc.in`,
      access: picked.access,
    });
    navigate("/success?kind=signin");
  };

  return (
    <AuthShell>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
      >
        <div>
          <h1 className="text-[32px] font-medium leading-[1.4] text-black">Create Account</h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-ui-muted">
            Open the assessment for this facility. It only takes a minute to get started.
          </p>
        </div>
        <AuthField label="Full Name">
          <AuthInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Arjun Mehta" autoComplete="name" />
        </AuthField>
        <AuthField label="Work Email">
          <AuthInput value={email} onChange={(e) => setEmail(e.target.value)} placeholder="arjun@greenarc.in" autoComplete="email" />
        </AuthField>
        <AccountPicker
          label="Employee ID"
          account={account}
          query={query}
          onQuery={(v) => { setQuery(v); setAccount(null); setOpen(true); setDenied(""); }}
          open={open}
          onOpen={setOpen}
          rows={rows}
          onPick={(row) => { setAccount(row); setQuery(""); setOpen(false); setDenied(""); }}
          error={denied}
        />
        <AuthField label="Create Password" error={mismatch}>
          <PasswordInput value={password} onChange={setPw} placeholder="Enter Password" autoComplete="new-password" />
        </AuthField>
        <AuthField label="Confirm Password">
          <PasswordInput value={confirm} onChange={setConfirm} placeholder="Confirm Password" autoComplete="new-password" />
        </AuthField>
        <PrimaryAuthButton htmlType="submit">Get Started</PrimaryAuthButton>
        <AuthFoot prompt="Already have an account?" action="Sign In" to="/sign-in" />
      </form>
    </AuthShell>
  );
}
