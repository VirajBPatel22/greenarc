import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthFoot, PrimaryAuthButton } from "@/components/auth/fields";
import { DEMO_OTP, findAccount, maskEmail } from "@/data/session";

export default function Verify() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const account = findAccount(email);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const setAt = (i: number, raw: string) => {
    const ch = raw.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    setError("");
    if (ch && i < 5) refs.current[i + 1]?.focus();
  };

  const submit = () => {
    const code = digits.join("");
    if (code !== DEMO_OTP) {
      setError("That code does not match.");
      return;
    }
    navigate("/success?kind=reset");
  };

  return (
    <AuthShell>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
      >
        <div>
          <h1 className="text-[32px] font-medium leading-[1.4] text-black">Email Verification</h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-ui-muted">
            Please enter the code that has been sent to{" "}
            <span className="text-brand-600">{maskEmail(account ? email || account.employeeId : email || "operator@greenarc.in")}</span>
          </p>
        </div>
        <div className="flex gap-3 sm:gap-6">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              maxLength={1}
              inputMode="numeric"
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              }}
              className="aspect-square min-w-0 flex-1 rounded-xl border border-neutral-300 bg-neutral-50 text-center text-[18px] font-medium text-black outline-none focus:border-brand-600"
            />
          ))}
        </div>
        {error && <p className="text-[14px] text-danger">{error}</p>}
        {note && <p className="text-[14px] text-ui-muted">{note}</p>}
        <PrimaryAuthButton htmlType="submit">Verify</PrimaryAuthButton>
        <p className="text-center text-[16px] text-neutral-500">
          Don't receive the code?{" "}
          <button
            type="button"
            className="font-medium tracking-[-0.02em] text-brand-600"
            onClick={() => setNote(`Resent. Demo code ${DEMO_OTP}.`)}
          >
            Resend
          </button>
        </p>
        <AuthFoot prompt="Remember your password?" action="Sign In" to="/sign-in" />
        <Link to="/forgot" className="hidden" />
      </form>
    </AuthShell>
  );
}
