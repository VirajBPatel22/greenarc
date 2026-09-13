import { useRef, useState, useEffect } from "react";
import {
  Bell, Code, DotsThreeVertical, Funnel, HardDrives, IdentificationCard, Plus, User, Leaf,
} from "@phosphor-icons/react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigModal } from "@/components/dashboard/FigModal";
import { DeviceFormModal } from "@/components/plant/DeviceFormModal";
import { StatusChip } from "@/components/chrome/StatusChip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  loadEmployees, loadNotify, loadProfile, saveEmployees, saveNotify, saveProfile, loadFactors, type FactorRegistry,
  refreshDeveloper, saveDeveloperKey, testDeveloperKey, type DeveloperView,
} from "@/api/workspace";
import { ApiError } from "@/api/client";
import { deleteNode } from "@/api/nodes";
import type { Employee, NotifyPrefs, Profile } from "@/data/workspace";
import { useRoster } from "@/data/roster";
import type { PlantUnit } from "@/data/plant";

type Tab = "profile" | "employees" | "notify" | "devices" | "factors" | "developer";

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  return (
    <DashboardLayout title="Settings" subtitle="Profile, roster, and which findings reach the bell">
      <div className="fig-card flex flex-col gap-4 p-4 xl:flex-row flex-1 min-h-0">
        <aside className="h-fit w-full shrink-0 rounded-xl bg-neutral-50 p-3 xl:w-[200px]">
          <p className="mb-2 px-2 text-[12px] font-medium text-neutral-500">Settings</p>
          {([
            { id: "profile" as const, label: "Profile", icon: User },
            { id: "employees" as const, label: "Employees", icon: IdentificationCard },
            { id: "devices" as const, label: "Devices", icon: HardDrives },
            { id: "notify" as const, label: "Notification", icon: Bell },
            { id: "factors" as const, label: "Emission Factors", icon: Leaf },
            { id: "developer" as const, label: "Developer", icon: Code },
          ]).map((item) => {
            const Ico = item.icon;
            const on = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative mb-0.5 flex h-10 w-full items-center gap-2 overflow-hidden px-3 text-[14px] font-medium",
                  on ? "bg-white text-brand-600" : "text-neutral-700 hover:bg-white/60",
                )}
                style={{ borderRadius: "0 8px 8px 0" }}
              >
                {on && <span className="absolute inset-y-0 left-0 w-[3px] bg-brand-600" />}
                <Ico size={18} weight={on ? "fill" : "regular"} />
                {item.label}
              </button>
            );
          })}
        </aside>
        {tab === "profile" && <ProfilePane />}
        {tab === "employees" && <EmployeesPane />}
        {tab === "devices" && <DevicesPane />}
        {tab === "notify" && <NotifyPane />}
        {tab === "factors" && <FactorsPane />}
        {tab === "developer" && <DeveloperPane />}
      </div>
    </DashboardLayout>
  );
}

function ProfilePane() {
  const [form, setForm] = useState<Profile>(loadProfile);
  const [saved, setSaved] = useState(false);
  const [showPw, setShowPw] = useState({ last: false, next: false, confirm: false });
  const [pw, setPw] = useState({ last: "", next: "", confirm: "" });
  const [pwNote, setPwNote] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    void saveProfile(form);
    if (pw.next) {
      if (pw.next !== pw.confirm) {
        setPwNote("New password and confirmation do not match.");
        return;
      }
      setPw({ last: "", next: "", confirm: "" });
      setPwNote("Password updated on this device only.");
    } else {
      setPwNote("");
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <section className="min-w-0 flex-1 overflow-y-auto scrollbar-none pr-1 -mr-1 pb-1">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-medium text-black">Profile Settings</h2>
          <p className="text-[13px] text-ui-muted">Name, employee ID, and access for the plant-manager account.</p>
        </div>
        <Button variant="primary" size="small" onClick={save}>{saved ? "Saved" : "Save"}</Button>
      </div>

      <Block title="Personal Information">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid size-16 place-items-center overflow-hidden rounded-full bg-[#C6EDE5] text-success-700">
            {form.photo ? <img src={form.photo} alt="" className="size-full object-cover" /> : <User size={24} />}
          </div>
          <div className="mr-auto">
            <p className="text-[14px] font-medium text-black">Profile Photo</p>
            <p className="text-[12px] text-ui-muted">Shown in the topbar. Stored on this device.</p>
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => set("photo", String(reader.result ?? ""));
            reader.readAsDataURL(f);
          }} />
          <Button variant="stroke" size="small" onClick={() => set("photo", "")}>Delete</Button>
          <Button variant="primary" size="small" onClick={() => file.current?.click()}>Upload</Button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="First Name" value={form.firstName} onChange={(v) => set("firstName", v)} />
          <Field label="Last Name" value={form.lastName} onChange={(v) => set("lastName", v)} />
          <Field label="Employee ID" value={form.employeeId} onChange={(v) => set("employeeId", v)} />
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-black">Department</span>
            <select value={form.department} onChange={(e) => set("department", e.target.value)} className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-[14px] outline-none">
              {["Operations", "Maintenance", "Sustainability", "HR", "Finance"].map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
        </div>
      </Block>

      <Block title="Account Information">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Username" value={form.username} onChange={(v) => set("username", v)} />
          <Field label="Email" value={form.email} onChange={(v) => set("email", v)} />
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-black">Phone Number</span>
            <span className="flex gap-2">
              <span className="grid h-10 w-16 place-items-center rounded-xl border border-neutral-300 text-[13px]">{form.country}</span>
              <input value={form.phone} onChange={(e) => set("phone", e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-neutral-300 px-3 text-[14px] outline-none" />
            </span>
          </label>
          <Field label="Right Access" value={form.access} onChange={(v) => set("access", v)} />
        </div>
      </Block>

      <Block title="Change Password">
        <div className="grid gap-4 sm:grid-cols-2">
          <PwField label="Last Password" value={pw.last} show={showPw.last} onToggle={() => setShowPw((s) => ({ ...s, last: !s.last }))} onChange={(v) => setPw((p) => ({ ...p, last: v }))} />
          <span />
          <PwField label="New Password" value={pw.next} show={showPw.next} onToggle={() => setShowPw((s) => ({ ...s, next: !s.next }))} onChange={(v) => setPw((p) => ({ ...p, next: v }))} />
          <PwField label="Confirm Password" value={pw.confirm} show={showPw.confirm} onToggle={() => setShowPw((s) => ({ ...s, confirm: !s.confirm }))} onChange={(v) => setPw((p) => ({ ...p, confirm: v }))} />
        </div>
        {pwNote && <p className="mt-3 text-[13px] text-ui-muted">{pwNote}</p>}
      </Block>
    </section>
  );
}

function EmployeesPane() {
  const [rows, setRows] = useState<Employee[]>(loadEmployees);
  const [filter, setFilter] = useState<"All" | Employee["access"]>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", employeeId: "", position: "", access: "Read-Only" as Employee["access"] });

  const visible = rows.filter((r) => filter === "All" || r.access === filter);

  const persist = (next: Employee[]) => {
    setRows(next);
    saveEmployees(next);
  };

  return (
    <section className="min-w-0 flex-1 flex flex-col min-h-0">
      <div className="mb-5 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-medium text-black">Employee List</h2>
          <p className="text-[13px] text-ui-muted">Who can open the assessment on this facility.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Button variant="stroke" size="small" className="gap-2" onClick={() => setFilterOpen((v) => !v)}>
              <Funnel size={14} /> Filter
            </Button>
            {filterOpen && (
              <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                {(["All", "Admin", "Operational Control", "Read-Only"] as const).map((f) => (
                  <button key={f} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setFilter(f); setFilterOpen(false); }}>
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button variant="primary" size="small" className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus size={14} /> Add Employee
          </Button>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scrollbar-none rounded-xl border border-neutral-200">
        <table className="w-full min-w-[640px] text-left relative">
          <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200">
            <tr>
              {["Employee Name", "Employee ID", "Position", "Access", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-[12px] font-medium text-black">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-t border-neutral-200">
                <td className="px-4 py-3 text-[13px] font-medium">{r.name}</td>
                <td className="px-4 py-3 text-[13px] text-ui-muted">{r.employeeId}</td>
                <td className="px-4 py-3 text-[13px]">{r.position}</td>
                <td className="px-4 py-3 text-[13px]">{r.access}</td>
                <td className="relative px-4 py-3 text-right">
                  <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-neutral-50" onClick={() => setMenu(menu === r.id ? null : r.id)} aria-label="Row actions">
                    <DotsThreeVertical size={16} />
                  </button>
                  {menu === r.id && (
                    <div className="absolute right-4 top-10 z-30 w-32 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { persist(rows.map((x) => x.id === r.id ? { ...x, access: x.access === "Read-Only" ? "Operational Control" : "Read-Only" } : x)); setMenu(null); }}>
                        Toggle access
                      </button>
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] text-danger hover:bg-neutral-50" onClick={() => { persist(rows.filter((x) => x.id !== r.id)); setMenu(null); }}>
                        Remove
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <FigModal open={addOpen} onClose={() => setAddOpen(false)} labelledBy="add-emp">
        <h3 id="add-emp" className="text-[18px] font-medium text-black">Add Employee</h3>
        <div className="mt-4 grid gap-3">
          <Field label="Name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} />
          <Field label="Employee ID" value={draft.employeeId} onChange={(v) => setDraft((d) => ({ ...d, employeeId: v }))} />
          <Field label="Position" value={draft.position} onChange={(v) => setDraft((d) => ({ ...d, position: v }))} />
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Access</span>
            <select value={draft.access} onChange={(e) => setDraft((d) => ({ ...d, access: e.target.value as Employee["access"] }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px]">
              <option>Admin</option>
              <option>Operational Control</option>
              <option>Read-Only</option>
            </select>
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="stroke" size="small" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="primary" size="small" onClick={() => {
            if (!draft.name.trim()) return;
            persist([...rows, { id: `e-${Date.now()}`, ...draft, name: draft.name.trim() }]);
            setDraft({ name: "", employeeId: "", position: "", access: "Read-Only" });
            setAddOpen(false);
          }}>Add</Button>
        </div>
      </FigModal>
    </section>
  );
}

function DevicesPane() {
  const units = useRoster();
  const [form, setForm] = useState<PlantUnit | null | "new">(null);
  const [menu, setMenu] = useState<string | null>(null);

  return (
    <section className="min-w-0 flex-1 flex flex-col min-h-0">
      <div className="mb-5 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-medium text-black">Devices</h2>
          <p className="text-[13px] text-ui-muted">
            Every engine node and how it is drawn. Saving a nameplate re-runs the assessment.
          </p>
        </div>
        <Button variant="primary" size="small" className="gap-1.5" onClick={() => setForm("new")}>
          <Plus size={14} /> Add device
        </Button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scrollbar-none rounded-xl border border-neutral-200">
        <table className="w-full text-left relative">
          <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200">
            <tr>
              {["Device", "Kind", "Location", "Demand", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-[12px] font-medium text-black">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {units.map((u) => (
              <tr key={u.id} className="border-t border-neutral-200">
                <td className="px-4 py-3">
                  <p className="text-[13px] font-medium">{u.label}</p>
                  <p className="text-[12px] text-ui-muted">{u.name}</p>
                </td>
                <td className="px-4 py-3 text-[13px] text-ui-muted">{u.type}</td>
                <td className="px-4 py-3 text-[13px] text-ui-muted">{u.location}</td>
                <td className="px-4 py-3 text-[13px]">{u.kwhDisplay}</td>
                <td className="px-4 py-3"><StatusChip status={u.status} on="paper" /></td>
                <td className="relative px-4 py-3 text-right">
                  <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-neutral-50" onClick={() => setMenu(menu === u.id ? null : u.id)} aria-label="Row actions">
                    <DotsThreeVertical size={16} />
                  </button>
                  {menu === u.id && (
                    <div className="absolute right-4 top-10 z-30 w-36 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setForm(u); setMenu(null); }}>
                        Edit
                      </button>
                      {u.engine ? (
                        <button type="button" className="block w-full px-3 py-2 text-left text-[13px] text-danger hover:bg-neutral-50" onClick={() => { void deleteNode(u.id).catch(() => undefined); setMenu(null); }}>
                          Remove
                        </button>
                      ) : (
                        <p className="px-3 py-2 text-[12px] text-ui-muted">Drawn only — not on the bill</p>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DeviceFormModal
        open={form !== null}
        unit={form && form !== "new" ? form : null}
        onClose={() => setForm(null)}
        onSaved={() => setForm(null)}
      />
    </section>
  );
}

function NotifyPane() {
  const [form, setForm] = useState<NotifyPrefs>(loadNotify);
  const [saved, setSaved] = useState(false);

  const save = () => {
    saveNotify(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  const alerts: { key: keyof NotifyPrefs["alerts"]; label: string }[] = [
    { key: "closureGap", label: "Material closure gap" },
    { key: "secGap", label: "SEC above cluster" },
    { key: "measureDue", label: "Action-plan measure due" },
    { key: "unmeasured", label: "Unmeasured train assets" },
    { key: "scheme", label: "Scheme eligibility reminder" },
  ];

  return (
    <section className="min-w-0 flex-1 overflow-y-auto scrollbar-none pr-1 -mr-1 pb-1">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-medium text-black">Notification</h2>
          <p className="text-[13px] text-ui-muted">Which assessment events reach the findings bell.</p>
        </div>
        <Button variant="primary" size="small" onClick={save}>{saved ? "Saved" : "Save"}</Button>
      </div>

      <Block title="Alert Type" hint="Select the types of events you want to be notified about">
        <ul className="space-y-3">
          {alerts.map((a) => (
            <li key={a.key} className="flex items-center justify-between gap-3">
              <span className="text-[14px] font-medium text-black">{a.label}</span>
              <Toggle checked={form.alerts[a.key]} onChange={() => setForm((f) => ({ ...f, alerts: { ...f.alerts, [a.key]: !f.alerts[a.key] } }))} />
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Notification Schedule" hint="Set when you want to receive alerts">
        {([
          ["receive", "Receive Alert"],
          ["anytime", "Anytime"],
          ["hours", "During Work Hours"],
          ["silent", "Silent Mode"],
        ] as const).map(([id, label]) => (
          <label key={id} className="mb-2 flex items-center gap-3 text-[14px]">
            <span className={cn("grid size-4 place-items-center rounded-full border", form.schedule === id ? "border-brand-600" : "border-neutral-400")}>
              {form.schedule === id && <span className="size-2 rounded-full bg-brand-600" />}
            </span>
            <input type="radio" className="sr-only" checked={form.schedule === id} onChange={() => setForm((f) => ({ ...f, schedule: id }))} />
            {label}
          </label>
        ))}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] text-ui-muted">Turn off all notification schedule</span>
          <Toggle checked={form.muted} onChange={() => setForm((f) => ({ ...f, muted: !f.muted }))} />
        </div>
      </Block>

      <Block title="Alert Priority" hint="Decide which alerts are marked as urgent">
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[13px] font-medium">High Priority</span>
          <select value={form.priority.high} onChange={(e) => setForm((f) => ({ ...f, priority: { ...f.priority, high: e.target.value } }))} className="h-10 w-full max-w-xs rounded-xl border border-neutral-300 px-3 text-[14px]">
            <option>Material findings</option>
            <option>Critical Alerts</option>
            <option>Closure gap</option>
          </select>
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[13px] font-medium">Medium Priority</span>
          <select value={form.priority.medium} onChange={(e) => setForm((f) => ({ ...f, priority: { ...f.priority, medium: e.target.value } }))} className="h-10 w-full max-w-xs rounded-xl border border-neutral-300 px-3 text-[14px]">
            <option>Action-plan measures</option>
            <option>Maintenance Alerts</option>
            <option>SEC gap</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Low Priority</span>
          <select value={form.priority.low} onChange={(e) => setForm((f) => ({ ...f, priority: { ...f.priority, low: e.target.value } }))} className="h-10 w-full max-w-xs rounded-xl border border-neutral-300 px-3 text-[14px]">
            <option>Unmeasured assets</option>
            <option>Performance Alerts</option>
            <option>Scheme reminders</option>
          </select>
        </label>
      </Block>
    </section>
  );
}

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 rounded-xl bg-neutral-50 p-5 last:mb-0">
      <div className="mb-4">
        <h3 className="text-[16px] font-medium text-black">{title}</h3>
        {hint && <p className="text-[12px] text-ui-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-black">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-[14px] outline-none focus:border-brand-600" />
    </label>
  );
}

function PwField({
  label, value, show, onToggle, onChange,
}: { label: string; value: string; show: boolean; onToggle: () => void; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-black">{label}</span>
      <span className="relative block">
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 pr-10 text-[14px] outline-none" />
        <button type="button" onClick={onToggle} className="absolute right-2 top-1/2 -translate-y-1/2 text-[12px] text-ui-muted">{show ? "Hide" : "Show"}</button>
      </span>
    </label>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-brand-600" : "bg-neutral-300")}
    >
      <span className={cn("absolute left-0 top-0.5 size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
    </button>
  );
}

function FactorsPane() {
  const [registry, setRegistry] = useState<FactorRegistry | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadFactors().then((res) => {
      console.log("Factors API response:", res);
      if (res) {
        setRegistry(res);
        setError(false);
      } else {
        setError(true);
      }
    }).catch((err) => {
      console.error("Factors API error:", err);
      setError(true);
    });
  }, []);

  return (
    <section className="min-w-0 flex-1 flex flex-col min-h-0">
      <div className="mb-5 shrink-0">
        <h2 className="text-[18px] font-medium text-black">Emission Factors</h2>
        <p className="text-[13px] text-ui-muted">
          Authoritative CO₂ conversion factors used for all carbon accounting. Maintained centrally by GreenArc based on published regulatory standards. {registry ? `Current version: ${registry.version}` : ""}
        </p>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scrollbar-none rounded-xl border border-neutral-200">
        <table className="w-full min-w-[700px] text-left relative">
          <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200">
            <tr>
              {["Material / Energy Source", "Value", "Unit", "Regulatory Authority"].map((h) => (
                <th key={h} className="px-4 py-3 text-[12px] font-medium text-black">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {registry?.items.map((r) => (
              <tr key={r.key} className="border-t border-neutral-200 hover:bg-neutral-50/50">
                <td className="px-4 py-3">
                  <p className="text-[13px] font-medium text-black">{r.label}</p>
                </td>
                <td className="px-4 py-3 text-[13px] font-mono text-brand-700">
                  {r.value}
                </td>
                <td className="px-4 py-3 text-[13px] text-ui-muted">
                  {r.emissionUnit} / {r.perUnit}
                </td>
                <td className="px-4 py-3">
                  <p className="text-[12px] font-medium text-neutral-800">{r.authority}</p>
                  <p className="text-[11px] text-ui-muted">{r.version}</p>
                </td>
              </tr>
            ))}
            {!registry && !error && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-ui-muted">
                  Loading factors...
                </td>
              </tr>
            )}
            {error && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-danger">
                  Failed to load emission factors from the backend.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function DeveloperPane() {
  const [view, setView] = useState<DeveloperView | null>(null);
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<"save" | "test" | null>(null);
  const [note, setNote] = useState<{ tone: "ok" | "err" | "info"; text: string } | null>(null);

  useEffect(() => { void refreshDeveloper().then(setView); }, []);

  const save = async () => {
    setBusy("save"); setNote(null);
    try {
      const v = await saveDeveloperKey(key.trim());
      setView(v); setKey("");
      setNote({ tone: "ok", text: v.hasKey
        ? `Saved. The advisor is using ${v.geminiKeyMasked} from now on — no restart needed.`
        : "Stored key cleared. The server falls back to its .env key, if any." });
    } catch (e) {
      setNote({ tone: "err", text: e instanceof ApiError ? e.message : "Could not save the key." });
    } finally { setBusy(null); }
  };

  const test = async () => {
    setBusy("test"); setNote(null);
    try {
      const r = await testDeveloperKey();
      setNote({ tone: "ok", text: `Gemini answered with ${r.model} using ${r.keyMasked}.` });
    } catch (e) {
      setNote({ tone: "err", text: e instanceof ApiError ? e.message : "Could not reach the server." });
    } finally { setBusy(null); }
  };

  const sourceLabel = view?.keySource === "settings" ? "Saved in Settings" : view?.keySource === "env" ? "From the server's .env" : "Not configured";

  return (
    <section className="min-w-0 flex-1 overflow-y-auto scrollbar-none pr-1 -mr-1 pb-1">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-medium text-black">Developer</h2>
          <p className="text-[13px] text-ui-muted">Provider keys the Circular Advisor, voice and intake calls use. Changes apply to the next request.</p>
        </div>
      </div>

      <Block title="Gemini API key" hint="Google AI Studio key for gemini-flash-lite-latest. Stored on the server, never echoed back in full.">
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
          <span className={cn("size-2.5 rounded-full", view?.hasKey ? "bg-success-700" : "bg-neutral-300")} />
          <div className="mr-auto">
            <p className="text-[13px] font-medium text-black">{view ? (view.hasKey ? "Key active" : "No key") : "Checking…"}</p>
            <p className="text-[12px] text-ui-muted">{view ? `${sourceLabel}${view.hasKey ? ` · ${view.geminiKeyMasked}` : ""}` : ""}</p>
          </div>
          <Button variant="stroke" size="small" disabled={busy !== null || !view?.hasKey} onClick={test}>
            {busy === "test" ? "Testing…" : "Test key"}
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <PwField label="New key" value={key} show={show} onToggle={() => setShow((v) => !v)} onChange={setKey} />
          <Button variant="primary" size="small" disabled={busy !== null || (!key.trim() && view?.keySource !== "settings")} onClick={save}>
            {busy === "save" ? "Saving…" : key.trim() ? "Save & apply" : "Clear stored key"}
          </Button>
        </div>
        {note && (
          <p className={cn("mt-3 text-[13px]", note.tone === "ok" ? "text-success-700" : note.tone === "err" ? "text-danger" : "text-ui-muted")}>{note.text}</p>
        )}
        <p className="mt-4 text-[12px] leading-relaxed text-ui-muted">
          The key is written to the server database and pushed into the running process, so the advisor's very next call uses it. Leave the field empty and save to fall back to the server's own configuration.
        </p>
      </Block>
    </section>
  );
}
