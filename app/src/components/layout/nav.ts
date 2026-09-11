import {
  CalendarDots, Faders, FileText, Files, FolderOpen, Gauge, Gear, HardDrives,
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
 * `h` and `iconSize` are read from Figma node 20165:42879, not chosen. The
 * source rows are 40, 40, 36, 38, 36, 36, 36, 36 tall with icons at 20, 18, 18,
 * 18, 18, 16, 16, 16 — inconsistent, but every row below a taller one sits 2 or
 * 4px lower because of it, so reproducing the screen means reproducing this.
 */
export interface NavItem {
  to: string;
  label: string;
  /** The label the source kit used, kept so the mapping stays traceable. */
  was: string;
  icon: Icon;
  /** Row height in px, from Figma. */
  h: number;
  /** Icon box in px, from Figma. */
  iconSize: number;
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
      { to: "/", label: "Facility Overview", was: "Dashboard", icon: Gauge, h: 40, iconSize: 20, ready: true },
      { to: "/assets", label: "Asset Register", was: "Real Time Data", icon: SquaresFour, h: 40, iconSize: 18 },
      { to: "/trend", label: "Trend & Benchmark", was: "Historical Data", icon: TrendUp, h: 36, iconSize: 18 },
    ],
  },
  {
    heading: "Facility",
    items: [
      { to: "/plant", label: "Plant Flow", was: "Compressor", icon: Wrench, h: 38, iconSize: 18 },
      { to: "/advisor", label: "Circular Advisor", was: "AI Recommendations", icon: Sparkle, h: 36, iconSize: 18 },
      { to: "/actions", label: "Action Plan", was: "Maintenance Schedule", icon: CalendarDots, h: 36, iconSize: 16 },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/report", label: "Compliance Report", was: "Generate Report", icon: FolderOpen, h: 36, iconSize: 16 },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/settings", label: "Settings", was: "Setting", icon: Faders, h: 36, iconSize: 16 },
      { to: "/kit", label: "Component Kit", was: "Help", icon: Question, h: 36, iconSize: 16, ready: true },
      { to: "/compare", label: "Compare to Figma", was: "—", icon: FileText, h: 36, iconSize: 16, ready: true },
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
      { to: "/", label: "Dashboard", was: "", icon: Gauge, h: 40, iconSize: 20, ready: true },
      { to: "/assets", label: "Real Time Data", was: "", icon: Hourglass, h: 40, iconSize: 18 },
      { to: "/trend", label: "Historical Data", was: "", icon: HardDrives, h: 36, iconSize: 18 },
    ],
  },
  {
    heading: "Compressor Management",
    items: [
      { to: "/plant", label: "Compressor", was: "", icon: Files, h: 38, iconSize: 18 },
      { to: "/advisor", label: "AI Recommendations", was: "", icon: Sparkle, h: 36, iconSize: 18 },
      { to: "/actions", label: "Maintenance Schedule", was: "", icon: CalendarDots, h: 36, iconSize: 16 },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/report", label: "Generate Report", was: "", icon: FolderOpen, h: 36, iconSize: 16 },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/settings", label: "Setting", was: "", icon: Gear, h: 36, iconSize: 16 },
      { to: "/kit", label: "Help", was: "", icon: Question, h: 36, iconSize: 16 },
    ],
  },
];
