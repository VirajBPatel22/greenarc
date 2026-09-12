import { Check, type CheckSpec } from "@/components/check/Check";
import { Topbar } from "@/components/layout/Topbar";
import { TOPBAR } from "@/design/layout";

/**
 * The topbar audit. Reference is Figma node `20165:34892`, which sits at
 * 281,19 in the 1440x1024 screen render.
 *
 * Every control is one height — 36, shadcn's `Button` default — where the
 * source runs 48 inside a 52px bar. The bar is 40, the height of the title
 * block, so it takes no more room than the words in it.
 */
const SPEC: CheckSpec = {
  node: "20165:34892",
  frame: [1140, TOPBAR.height + 16],
  crop: [281, 11],
  render: "/figma/screens/dashboard.png",
  renderSize: [1440, 1024],
  parts: (root) => {
    const header = root.querySelector("header")!;
    const actions = header.querySelector(":scope > div:nth-of-type(2)")!;
    return {
      header,
      title: header.querySelector("h1"),
      actions,
      facility: actions.children[0],
      search: actions.children[1],
      avatar: actions.children[4],
    };
  },
  rhythm: (root) => {
    const actions = root.querySelector("header > div:nth-of-type(2)")!;
    // Four 36px controls; the avatar is a circle on its own scale.
    return { "action controls": [...actions.children].slice(0, 4) };
  },
};

export default function TopbarCheck() {
  return (
    <Check spec={SPEC}>
      <div className="w-[1140px] bg-[#F6F8FA] py-2">
        <Topbar title="Facility Overview" sub="From a billed 8,88,000 kWh" />
      </div>
    </Check>
  );
}
