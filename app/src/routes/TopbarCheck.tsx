import { Check, type CheckSpec } from "@/components/check/Check";
import { Topbar } from "@/components/layout/Topbar";

/**
 * Every box in Figma node `20165:34892` ("profile"), as x, y, w, h relative to
 * the topbar. It sits at 281,19 in the 1440x1024 screen render.
 *
 * The right-hand group is the arithmetic worth checking:
 * 128 + 12 + 308 + 12 + 48 + 12 + 48 + 12 + 48 = 628.
 */
const SPEC: CheckSpec = {
  node: "20165:34892",
  frame: [1140, 52],
  crop: [281, 19],
  render: "/figma/dashboard.png",
  renderSize: [1440, 1024],
  boxes: [
    ["topbar",   [0, 0, 1140, 52]],
    ["title",    [0, 0, 231, 25]],
    ["subtitle", [0, 31, 231, 22]],
    ["controls", [512, 2, 628, 48]],
    ["facility", [512, 2, 128, 48]],
    ["search",   [652, 2, 308, 48]],
    ["bell",     [972, 2, 48, 48]],
    ["gear",     [1032, 2, 48, 48]],
    ["avatar",   [1092, 2, 48, 48]],
  ],
  probe: (root) => {
    const header = root.querySelector("header")!;
    const controls = header.querySelector(":scope > div:nth-of-type(2)")!;
    const kids = [...controls.children];
    return [
      header,
      header.querySelector("h1"),
      header.querySelector("p"),
      controls,
      kids[0], kids[1], kids[2], kids[3], kids[4],
    ];
  },
};

export default function TopbarCheck() {
  return (
    <Check spec={SPEC}>
      {/* The source's own strings, so the comparison measures the chrome.
          The running app says what this screen actually is. */}
      <div className="w-[1140px] bg-[#F6F8FA]">
        <Topbar title="Dashboard" sub="Updated: 12s ago, 19:00" />
      </div>
    </Check>
  );
}
