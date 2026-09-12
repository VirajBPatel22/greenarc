import { Check, type CheckSpec } from "@/components/check/Check";
import { Sidebar } from "@/components/layout/Sidebar";
import { SIDEBAR } from "@/design/layout";

/**
 * The sidebar audit. Reference is Figma node `20165:42879`; the geometry is
 * `design/layout.ts`, which records every place it differs from the source.
 *
 * The rhythm group is the one that matters. In the source the eleven nav rows
 * are 36, 38 and 40 tall with 12px between them; here they are one height with
 * one pitch, which is what a list of like things should be.
 */
const SPEC: CheckSpec = {
  node: "20165:42879",
  frame: [SIDEBAR.width, 1024],
  crop: [0, 0],
  render: "/figma/screens/dashboard.png",
  renderSize: [1440, 1024],
  parts: (root) => {
    const aside = root.querySelector("aside")!;
    const rows = [...aside.querySelectorAll("a")];
    return {
      aside,
      header: aside.querySelector("header"),
      "first section label": aside.querySelector("nav p"),
      "first row": rows[0],
      "last row": rows.at(-1),
      "upgrade card": aside.querySelector(".mt-auto > *"),
    };
  },
  rhythm: (root) => {
    const aside = root.querySelector("aside")!;
    // Pitch is measured inside a section. Across a section boundary it is
    // meant to jump — that gap is the grouping.
    const groups: Record<string, Element[]> = {};
    [...aside.querySelectorAll("nav > div, nav ~ div > div")].forEach((section) => {
      const rows = [...section.querySelectorAll("a")];
      const name = section.querySelector("p")?.textContent?.trim();
      if (rows.length > 1 && name) groups[`rows · ${name.toLowerCase()}`] = rows;
    });
    // Section labels are deliberately not on a fixed pitch — sections hold
    // different numbers of rows — so they are audited for height, not spacing.
    return groups;
  },
};

export default function SidebarCheck() {
  return (
    <Check spec={SPEC}>
      {/* Kit labels, so the comparison reads against the source's own words. */}
      <Sidebar collapsed={false} onToggle={() => undefined} />
    </Check>
  );
}
