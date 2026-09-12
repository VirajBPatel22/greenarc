import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField, AuthFoot, AuthInput, PrimaryAuthButton } from "@/components/auth/fields";
import { findAccount } from "@/data/session";

export default function Forgot() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const account = findAccount(email);
    if (!account) {
      setError("No operator is registered with that address.");
      return;
    }
    navigate(`/verify?email=${encodeURIComponent(email.trim())}`);
  };

  return (
    <AuthShell>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
      >
        <div>
          <h1 className="text-[32px] font-medium leading-[1.4] text-black">Forgot Password</h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-ui-muted">
            Enter the email address associated with your account
          </p>
        </div>
        <AuthField label="Work Email" error={error}>
          <AuthInput
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            placeholder="arjun@greenarc.in"
            autoComplete="email"
          />
        </AuthField>
        <PrimaryAuthButton htmlType="submit">Verify</PrimaryAuthButton>
        <AuthFoot prompt="Remember your password?" action="Sign In" to="/sign-in" />
      </form>
    </AuthShell>
  );
}
