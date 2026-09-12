/**
 * Demo session. The kit's Firebase/OTP stack is not in this repo; the
 * roster and a device-local password are enough to walk the Figma screens.
 * Demand figures never live here.
 */
import { loadEmployees, loadProfile, saveProfile } from "@/api/workspace";

import { DEFAULT_EMPLOYEES, DEFAULT_PROFILE, type Employee, type Profile } from "./workspace";

export const DEMO_PASSWORD = "foundry";
export const DEMO_OTP = "143377";

export interface Session {
  employeeId: string;
  name: string;
  email: string;
  access: string;
}

const SESSION_KEY = "greenarc.session";
const PASS_KEY = "greenarc.passwords";
const EVENT = "greenarc-session";

function readPasswords(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PASS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writePasswords(map: Record<string, string>) {
  localStorage.setItem(PASS_KEY, JSON.stringify(map));
}

export function passwordFor(employeeId: string) {
  return readPasswords()[employeeId] ?? DEMO_PASSWORD;
}

export function setPassword(employeeId: string, password: string) {
  const next = readPasswords();
  next[employeeId] = password;
  writePasswords(next);
}

export function accounts(): Employee[] {
  const rows = loadEmployees();
  return rows.length ? rows : DEFAULT_EMPLOYEES;
}

export function findAccount(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const profile = loadProfile();
  const rows = accounts();
  const fromRoster = rows.find((e) => {
    const mail = emailOf(e).toLowerCase();
    return (
      e.employeeId.toLowerCase() === q
      || e.name.toLowerCase() === q
      || mail === q
    );
  });
  if (fromRoster) return fromRoster;
  if (
    profile.employeeId.toLowerCase() === q
    || profile.email.toLowerCase() === q
    || profile.username.toLowerCase() === q
  ) {
    return {
      id: "profile",
      name: `${profile.firstName} ${profile.lastName}`.trim(),
      employeeId: profile.employeeId,
      position: profile.access,
      access: "Admin" as const,
    };
  }
  return null;
}

export function emailOf(row: Employee) {
  const profile = loadProfile();
  if (row.employeeId === profile.employeeId && profile.email) return profile.email;
  const slug = row.name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");
  return `${slug}@greenarc.in`;
}

export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!domain || user.length < 2) return email;
  return `${user[0]}****${user.slice(-1)}@${domain}`;
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed?.employeeId ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(EVENT));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function signIn(account: Employee, password: string) {
  if (passwordFor(account.employeeId) !== password) return false;
  const profile = loadProfile();
  saveSession({
    employeeId: account.employeeId,
    name: account.name,
    email: emailOf(account),
    access: account.access,
  });
  if (account.employeeId === DEFAULT_PROFILE.employeeId) {
    saveProfile({ ...profile, access: account.access });
  }
  return true;
}

export function applySessionToProfile(account: Employee) {
  const prev = loadProfile();
  const [first, ...rest] = account.name.split(" ");
  const next: Profile = {
    ...prev,
    firstName: first || prev.firstName,
    lastName: rest.join(" ") || prev.lastName,
    employeeId: account.employeeId,
    email: emailOf(account),
    access: account.access,
    username: account.name.toLowerCase().replace(/\s+/g, "."),
  };
  saveProfile(next);
  window.dispatchEvent(new Event("greenarc-profile"));
}
