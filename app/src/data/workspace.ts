/**
 * Operator-facing workspace state. Profile and roster are session prefs —
 * they are not engine output. Defaults match the plant-manager account
 * already shown in the topbar.
 */
export interface Profile {
  firstName: string;
  lastName: string;
  employeeId: string;
  department: string;
  username: string;
  email: string;
  phone: string;
  country: string;
  access: string;
  photo: string;
}

export interface Employee {
  id: string;
  name: string;
  employeeId: string;
  position: string;
  access: "Admin" | "Operational Control" | "Read-Only";
}

export interface NotifyPrefs {
  alerts: {
    closureGap: boolean;
    secGap: boolean;
    measureDue: boolean;
    unmeasured: boolean;
    scheme: boolean;
  };
  schedule: "receive" | "anytime" | "hours" | "silent";
  muted: boolean;
  priority: {
    high: string;
    medium: string;
    low: string;
  };
}

export const DEFAULT_PROFILE: Profile = {
  firstName: "Arjun",
  lastName: "Mehta",
  employeeId: "GA-001",
  department: "Operations",
  username: "arjun.mehta",
  email: "arjun@greenarc.in",
  phone: "9876500123",
  country: "+91",
  access: "Manager",
  photo: "",
};

export const DEFAULT_EMPLOYEES: Employee[] = [
  { id: "e1", name: "Arjun Mehta", employeeId: "GA-001", position: "Plant manager", access: "Admin" },
  { id: "e2", name: "Priya Shah", employeeId: "GA-002", position: "Sustainability officer", access: "Operational Control" },
  { id: "e3", name: "Vikram Singh", employeeId: "GA-003", position: "Maintenance engineer", access: "Operational Control" },
  { id: "e4", name: "Neha Patel", employeeId: "GA-004", position: "Shift supervisor", access: "Read-Only" },
  { id: "e5", name: "Karan Desai", employeeId: "GA-005", position: "Foundry operator", access: "Read-Only" },
];

export const DEFAULT_NOTIFY: NotifyPrefs = {
  alerts: {
    closureGap: true,
    secGap: true,
    measureDue: true,
    unmeasured: true,
    scheme: true,
  },
  schedule: "anytime",
  muted: false,
  priority: {
    high: "Material findings",
    medium: "Action-plan measures",
    low: "Unmeasured assets",
  },
};

const KEYS = {
  profile: "greenarc.profile",
  employees: "greenarc.employees",
  notify: "greenarc.notify",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

export function loadProfile(): Profile {
  return read(KEYS.profile, DEFAULT_PROFILE);
}

export function saveProfile(p: Profile) {
  localStorage.setItem(KEYS.profile, JSON.stringify(p));
}

export function loadEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(KEYS.employees);
    if (!raw) return DEFAULT_EMPLOYEES;
    const parsed = JSON.parse(raw) as Employee[];
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_EMPLOYEES;
  } catch {
    return DEFAULT_EMPLOYEES;
  }
}

export function saveEmployees(rows: Employee[]) {
  localStorage.setItem(KEYS.employees, JSON.stringify(rows));
}

export function loadNotify(): NotifyPrefs {
  const n = read(KEYS.notify, DEFAULT_NOTIFY);
  return {
    ...DEFAULT_NOTIFY,
    ...n,
    alerts: { ...DEFAULT_NOTIFY.alerts, ...n.alerts },
    priority: { ...DEFAULT_NOTIFY.priority, ...n.priority },
  };
}

export function saveNotify(n: NotifyPrefs) {
  localStorage.setItem(KEYS.notify, JSON.stringify(n));
}

export function initialsOf(p: Profile) {
  return `${p.firstName.charAt(0)}${p.lastName.charAt(0)}`.toUpperCase();
}
