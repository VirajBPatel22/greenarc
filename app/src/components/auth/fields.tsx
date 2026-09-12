import { useState, type InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { CaretDown, Eye, EyeSlash } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { emailOf } from "@/data/session";
import type { Employee } from "@/data/workspace";

export function AuthField({
  label, error, children,
}: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block w-full">
      <span className="mb-1.5 block text-[16px] font-medium tracking-[-0.02em] text-black">{label}</span>
      {children}
      {error && <p className="mt-1.5 text-[14px] text-danger">{error}</p>}
    </label>
  );
}

export function AuthInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-12 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-[16px] text-black outline-none",
        "placeholder:text-neutral-500 focus:border-brand-600",
        props.className,
      )}
    />
  );
}

export function PasswordInput({
  value, onChange, placeholder = "Enter Password", autoComplete = "current-password",
}: { value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <AuthInput
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pr-11"
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-700"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeSlash size={24} /> : <Eye size={24} />}
      </button>
    </span>
  );
}

export function PrimaryAuthButton({
  children, onClick, htmlType = "button", disabled,
}: { children: React.ReactNode; onClick?: () => void; htmlType?: "button" | "submit"; disabled?: boolean }) {
  return (
    <button
      type={htmlType}
      disabled={disabled}
      onClick={onClick}
      className="flex h-[54px] w-full items-center justify-center rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 text-[16px] font-medium tracking-[-0.02em] text-white disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function Avatar({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/);
  const initials = `${parts[0]?.[0] ?? "G"}${parts[1]?.[0] ?? ""}`.toUpperCase();
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#C6EDE5] text-[12px] font-semibold text-success-700">
      {initials}
    </span>
  );
}

export function AccountPicker({
  account, query, onQuery, open, onOpen, rows, onPick, error, label = "Email or Employee ID",
}: {
  account: Employee | null;
  query: string;
  onQuery: (v: string) => void;
  open: boolean;
  onOpen: (v: boolean) => void;
  rows: Employee[];
  onPick: (row: Employee) => void;
  error?: string;
  label?: string;
}) {
  return (
    <AuthField label={label} error={error}>
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(!open)}
          className="flex h-12 w-full items-center gap-2 rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-left"
        >
          {account ? (
            <>
              <Avatar name={account.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] text-black">{emailOf(account)}</span>
                <span className="block truncate text-[12px] text-ui-muted">{account.position}</span>
              </span>
            </>
          ) : (
            <span className="flex-1 truncate text-[16px] text-neutral-500">
              {query || "Search name, ID, or email"}
            </span>
          )}
          <CaretDown size={24} className="shrink-0 text-neutral-700" />
        </button>
        {open && (
          <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-brand-400 bg-white p-3 shadow-xl">
            <AuthInput
              autoFocus
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="James, GA-001…"
              className="mb-2 bg-white"
            />
            <ul className="max-h-48 space-y-1 overflow-y-auto">
              {rows.length === 0 && (
                <li className="px-1 py-2 text-[13px] text-ui-muted">No matching operator.</li>
              )}
              {rows.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => onPick(row)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-brand-50"
                  >
                    <Avatar name={row.name} />
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] text-black">{emailOf(row)}</span>
                      <span className="block truncate text-[12px] text-ui-muted">{row.position} · {row.employeeId}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AuthField>
  );
}

export function AuthFoot({ prompt, action, to }: { prompt: string; action: string; to: string }) {
  return (
    <p className="text-center text-[16px] text-neutral-500">
      {prompt}{" "}
      <Link to={to} className="font-medium tracking-[-0.02em] text-brand-600">{action}</Link>
    </p>
  );
}
