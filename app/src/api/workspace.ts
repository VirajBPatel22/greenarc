/**
 * Profile, roster and alert preferences — server-side so Settings and
 * sign-in agree across devices. Defaults are the same ones workspace.ts
 * ships, so the offline client shows the same first screen.
 *
 * loadX/saveX keep the names the screens already call. loadX is the store's
 * value right now; saveX moves the store first and then PUTs.
 */
import {
  DEFAULT_EMPLOYEES, DEFAULT_NOTIFY, DEFAULT_PROFILE,
  type Employee, type NotifyPrefs, type Profile,
} from "@/data/workspace";

export interface FactorRegistry {
  version: string;
  items: {
    key: string;
    label: string;
    value: number;
    perUnit: string;
    emissionUnit: string;
    authority: string;
    version: string;
    url?: string;
    note?: string;
  }[];
}

import { OFFLINE, get, post, put } from "./client";
import { createStore, useStore } from "./store";

export const profileStore = createStore<Profile>(DEFAULT_PROFILE);
export const employeesStore = createStore<Employee[]>(DEFAULT_EMPLOYEES);
export const notifyStore = createStore<NotifyPrefs>(DEFAULT_NOTIFY);

export const useProfile = () => useStore(profileStore);
export const useEmployees = () => useStore(employeesStore);
export const useNotify = () => useStore(notifyStore);

export const loadProfile = (): Profile => profileStore.get();
export const loadEmployees = (): Employee[] => employeesStore.get();
export const loadNotify = (): NotifyPrefs => notifyStore.get();

export async function refreshWorkspace(): Promise<void> {
  const [p, e, n] = await Promise.all([
    get<Profile>("/workspace/profile"),
    get<Employee[]>("/workspace/employees"),
    get<NotifyPrefs>("/workspace/notify"),
  ]);
  profileStore.set(p);
  employeesStore.set(e);
  notifyStore.set(n);
}

function persist<T>(path: string, next: T): Promise<void> {
  if (OFFLINE) return Promise.resolve();
  return put<T>(path, next).then(() => undefined).catch(() => undefined);
}

export function saveProfile(next: Profile): Promise<void> {
  profileStore.set(next);
  return persist("/workspace/profile", next);
}

export function saveEmployees(next: Employee[]): Promise<void> {
  employeesStore.set(next);
  return persist("/workspace/employees", next);
}

export function saveNotify(next: NotifyPrefs): Promise<void> {
  notifyStore.set(next);
  return persist("/workspace/notify", next);
}

export async function loadFactors(): Promise<FactorRegistry | null> {
  if (OFFLINE) return null;
  return get<FactorRegistry>("/workspace/factors").catch(() => null);
}

/** What the server tells us about the Gemini key. The key itself is never sent back. */
export interface DeveloperView {
  geminiApiKey: "";
  geminiKeyMasked: string;
  hasKey: boolean;
  keySource: "settings" | "env" | "none";
}

export const developerStore = createStore<DeveloperView | null>(null);
export const useDeveloper = () => useStore(developerStore);

export async function refreshDeveloper(): Promise<DeveloperView | null> {
  if (OFFLINE) return null;
  const v = await get<DeveloperView>("/workspace/developer").catch(() => null);
  developerStore.set(v);
  return v;
}

/** PUT the new key; the server pushes it into the running process at once. Throws ApiError on failure. */
export async function saveDeveloperKey(geminiApiKey: string): Promise<DeveloperView> {
  const v = await put<DeveloperView>("/workspace/developer", { geminiApiKey });
  developerStore.set(v);
  return v;
}

/** Round-trip the effective key against Gemini. Throws ApiError with the server's sentence. */
export function testDeveloperKey(): Promise<{ ok: boolean; model: string; keyMasked: string }> {
  return post<{ ok: boolean; model: string; keyMasked: string }>("/workspace/developer/test");
}
