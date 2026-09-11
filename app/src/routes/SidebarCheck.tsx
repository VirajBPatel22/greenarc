import { Check, type CheckSpec } from "@/components/check/Check";
import { Sidebar } from "@/components/layout/Sidebar";

/**
 * Every box in Figma node `20165:42879`, as x, y, w, h relative to the sidebar.
 *
 * The row heights really do run 40, 40, 36, 38, 36, 36, 36, 36 and the icons
 * 20, 18, 18, 18, 18, 16, 16, 16. The source is inconsistent, and since rows
 * stack with a 12px gap, every row below a taller one sits lower for it.
 * Reproducing the screen means reproducing that.
 */
const SPEC: CheckSpec = {
  node: "20165:42879",
  frame: [261, 1024],
  crop: [0, 0],
  render: "/figma/dashboard.png",
  renderSize: [1440, 1024],
  boxes: [
    ["sidebar",               [0, 0, 261, 1024]],
    ["heading",               [12, 16, 237, 36]],
    ["label Overview",        [12, 84, 237, 26]],
    ["row Dashboard",         [12, 122, 237, 40]],
    ["row Real Time Data",    [12, 174, 237, 40]],
    ["row Historical Data",   [12, 226, 237, 36]],
    ["label Compressor Mgmt", [12, 286, 237, 26]],
    ["row Compressor",        [12, 324, 237, 38]],
    ["row AI Recommend",      [12, 374, 237, 36]],
    ["row Maintenance",       [12, 422, 237, 36]],
    ["label Reports",         [12, 482, 237, 26]],
    ["row Generate Report",   [12, 520, 237, 36]],
    ["upgrade card",          [12, 576, 236, 180]],
    ["label Others",          [12, 776, 237, 26]],
    ["row Setting",           [12, 814, 237, 36]],
    ["row Help",              [12, 862, 237, 36]],
  ],
  probe: (root) => {
    const aside = root.querySelector("aside")!;
    const rows = [...aside.querySelectorAll("a")];
    const heads = [...aside.querySelectorAll("p")].filter((p) =>
      ["Overview", "Compressor Management", "Reports", "Others"]
        .includes(p.textContent?.trim() ?? ""));
    return [
      aside, aside.querySelector("header"),
      heads[0], rows[0], rows[1], rows[2],
      heads[1], rows[3], rows[4], rows[5],
      heads[2], rows[6],
      aside.querySelector(":scope > div:nth-of-type(2)"),
      heads[3], rows[7], rows[8],
    ];
  },
};

export default function SidebarCheck() {
  return (
    <Check spec={SPEC}>
      {/* Kit labels, so the comparison measures chrome rather than renaming.
          Dashboard is forced active, as it is in the source render. */}
      <Sidebar labels="kit" activePath="/" />
    </Check>
  );
}
