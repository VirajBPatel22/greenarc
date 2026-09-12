/**
 * Operator-facing workspace shapes and their defaults. Profile and roster
 * are session prefs — they are not engine output. The stores that hold them
 * live in app/src/api/workspace.ts; this file is types and defaults only, so
 * the offline client and the server agree on the first screen.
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

export function initialsOf(p: Profile) {
  return `${p.firstName.charAt(0)}${p.lastName.charAt(0)}`.toUpperCase();
}
