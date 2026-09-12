import {
  CalendarDots, ChartLine, FileText, Faders, FolderOpen, Gauge, Question,
  Sparkle, SquaresFour, Wrench,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

/**
 * Navigation model. Labels and routes only — no geometry. The rail sizes every
 * row from `design/layout.ts`.
 *
 * `was` records what each item replaced in the source kit, so the mapping
 * stays traceable. "Real Time Data" becomes Asset Register because at that
 * point the operator is typing nameplate specs and nothing is live; calling it
 * real-time invites the one question this product least wants asked.
 */
export interface NavItem {
  to: string;
  label: string;
  was: string;
  icon: Icon;
  /** Shown in the command menu as the thing this screen answers. */
  hint: string;
  ready?: boolean;
}

export interface NavGroup {
  heading: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    heading: "Assessment",
    items: [
      { to: "/new/app", label: "Facility Overview", was: "Dashboard", icon: Gauge,
        hint: "The three figures that decide whether anything gets done", ready: true },
      { to: "/new/app/assets", label: "Asset Register", was: "Real Time Data", icon: SquaresFour,
        hint: "Nameplate ratings, hours and load factors" },
      { to: "/new/app/trend", label: "Trend & Benchmark", was: "Historical Data", icon: ChartLine,
        hint: "Specific energy against the cluster benchmark" },
    ],
  },
  {
    heading: "Facility",
    items: [
      { to: "/new/app/plant", label: "Plant Flow", was: "Compressor", icon: Wrench,
        hint: "Where the energy and the material actually go" },
      { to: "/new/app/advisor", label: "Circular Advisor", was: "AI Recommendations", icon: Sparkle,
        hint: "Substitutions and recovery routes, with citations" },
      { to: "/new/app/actions", label: "Action Plan", was: "Maintenance Schedule", icon: CalendarDots,
        hint: "Ranked measures, payback and scheme support" },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/new/app/report", label: "Compliance Report", was: "Generate Report", icon: FolderOpen,
        hint: "The document you hand to a lender or an auditor" },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/new/app/settings", label: "Settings", was: "Setting", icon: Faders,
        hint: "Tariff, factors, units and who can see money" },
      { to: "/new/states", label: "Component kit", was: "Help", icon: Question,
        hint: "Every component in all eight states", ready: true },
      { to: "/new", label: "Design tokens", was: "—", icon: FileText,
        hint: "The locked palette, type and space scale", ready: true },
    ],
  },
];

export const ALL_ITEMS = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.heading })));
