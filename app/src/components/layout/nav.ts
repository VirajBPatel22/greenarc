import {
  BarChart3, Columns2, FileText, Gauge, LayoutGrid, LifeBuoy, ListChecks,
  Settings, Sparkles, Workflow,
} from "lucide-react";

/**
 * The kit's sidebar, restated in the report's vocabulary.
 *
 * "Real Time Data" becomes Asset Register: at that point the operator is
 * entering nameplate specs and nothing is live. Naming it real-time invites the
 * one question the product least wants to be asked.
 */
export interface NavItem {
  to: string;
  label: string;
  icon: typeof Gauge;
  /** What this replaced in the source kit, kept so the mapping stays traceable. */
  was: string;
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
      { to: "/", label: "Facility Overview", icon: Gauge, was: "Dashboard", ready: true },
      { to: "/assets", label: "Asset Register", icon: LayoutGrid, was: "Real Time Data" },
      { to: "/trend", label: "Trend & Benchmark", icon: BarChart3, was: "Historical Data" },
    ],
  },
  {
    heading: "Facility",
    items: [
      { to: "/plant", label: "Plant Flow", icon: Workflow, was: "Compressor" },
      { to: "/advisor", label: "Circular Advisor", icon: Sparkles, was: "AI Recommendations" },
      { to: "/actions", label: "Action Plan", icon: ListChecks, was: "Maintenance Schedule" },
    ],
  },
  {
    heading: "Reports",
    items: [
      { to: "/report", label: "Compliance Report", icon: FileText, was: "Generate Report" },
    ],
  },
  {
    heading: "Others",
    items: [
      { to: "/settings", label: "Settings", icon: Settings, was: "Setting" },
      { to: "/kit", label: "Component Kit", icon: LifeBuoy, was: "—", ready: true },
      { to: "/compare", label: "Compare to Figma", icon: Columns2, was: "—", ready: true },
    ],
  },
];
