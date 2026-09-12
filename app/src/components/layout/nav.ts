import {
  CalendarDots, FileText, Files, FolderOpen, Gauge, Gear, HardDrives,
  Hourglass, Question, Sparkle, SquaresFour, TrendUp, Wrench,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

/**
 * The kit's sidebar, restated in the report's vocabulary.
 *
 * "Real Time Data" becomes Asset Register: at that point the operator is
 * entering nameplate specs and nothing is live. Naming it real-time invites the
 * one question the product least wants to be asked.
 *
 * Rows carry no geometry. The source gives them three heights (36, 38, 40) and
 * three icon sizes (16, 18, 20) for what is one kind of row; `design/layout.ts`
 * settles on 40 and 20 for all of them.
 */
export interface NavItem {
  to: string;
  label: string;
  /** The label the source kit used, kept so the mapping stays traceable. */
  was: string;
  icon: Icon;
  ready?: boolean;
}

export interface NavSection {
  heading: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  {
    heading: "Overview",
    items: [
      { to: "/", label: "Facility Overview", was: "Dashboard", icon: Gauge, ready: true },
      { to: "/assets", label: "Asset Register", was: "Real Time Data", icon: SquaresFour, ready: true },
      { to: "/trend", label: "Trend & Benchmark", was: "Historical Data", icon: TrendUp, ready: true },
    ],
  },
  {
    heading: "Facility",
    items: [
      { to: "/plant", label: "Plant Flow", was: "Compressor", icon: Wrench, ready: true },
      { to: "/advisor", label: "Circular Advisor", was: "AI Recommendations", icon: Sparkle, ready: true },
      { to: "/actions", label: "Action Plan", was: "Maintenance Schedule", icon: CalendarDots, ready: true },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/report", label: "Compliance Report", was: "Generate Report", icon: FolderOpen, ready: true },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/settings", label: "Settings", was: "Setting", icon: Gear, ready: true },
      { to: "/help", label: "Help", was: "Help", icon: Question, ready: true },
      { to: "/kit", label: "Component Kit", was: "—", icon: Files, ready: true },
      { to: "/compare", label: "Compare to Figma", was: "—", icon: FileText, ready: true },
    ],
  },
];

/**
 * The source kit's own labels and icons, for the pixel comparison on
 * `/check/sidebar`. Same geometry, same order, so putting this beside the Figma
 * render measures the chrome rather than our renaming.
 *
 * Nine of the ten are Phosphor and match the source exactly. The tenth,
 * "Server Square Update" on Historical Data, is from a different set; Phosphor
 * `HardDrives` stands in for it.
 */
export const KIT_NAV: NavSection[] = [
  {
    heading: "Overview",
    items: [
      { to: "/", label: "Dashboard", was: "", icon: Gauge, ready: true },
      { to: "/assets", label: "Real Time Data", was: "", icon: Hourglass },
      { to: "/trend", label: "Historical Data", was: "", icon: HardDrives },
    ],
  },
  {
    heading: "Compressor Management",
    items: [
      { to: "/plant", label: "Compressor", was: "", icon: Files },
      { to: "/advisor", label: "AI Recommendations", was: "", icon: Sparkle },
      { to: "/actions", label: "Maintenance Schedule", was: "", icon: CalendarDots },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/report", label: "Generate Report", was: "", icon: FolderOpen },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/settings", label: "Setting", was: "", icon: Gear },
      { to: "/kit", label: "Help", was: "", icon: Question },
    ],
  },
];
