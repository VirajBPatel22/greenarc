import { Check, type CheckSpec } from "@/components/check/Check";
import { Topbar } from "@/components/layout/Topbar";
import { TOPBAR } from "@/design/layout";

/**
 * The topbar audit. Reference is Figma node `20165:34892`, which sits at
 * 281,19 in the 1440x1024 screen render.
 *
 * Every control is one height here — 40, where the source runs 48 for the
 * buttons and 48 for the field inside a 52px bar.
 */
const SPEC: CheckSpec = {
  node: "20165:34892",
  frame: [1140, TOPBAR.height + 16],
  crop: [281, 11],
  render: "/figma/dashboard.png",
  renderSize: [1440, 1024],
  parts: (root) => {
    const header = root.querySelector("header")!;
    const controls = header.querySelector(":scope > div:nth-of-type(2)")!;
    return {
      header,
      title: header.querySelector("h1"),
      controls,
      facility: controls.children[0],
      search: controls.children[1],
      avatar: controls.children[4],
    };
  },
  rhythm: (root) => {
    const controls = root.querySelector("header > div:nth-of-type(2)")!;
    // The avatar is a circle and sits on its own scale, so it is not in here.
    return { "bar controls": [...controls.children].slice(0, 4) };
  },
};

export default function TopbarCheck() {
  return (
    <Check spec={SPEC}>
      <div className="w-[1140px] bg-[#F6F8FA] px-0 py-2">
        <Topbar title="Facility Overview" sub="From a billed 8,88,000 kWh" />
      </div>
    </Check>
  );
}
