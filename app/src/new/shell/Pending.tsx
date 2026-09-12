import { Compass } from "@phosphor-icons/react";
import { useLocation } from "react-router-dom";

import { Empty } from "../ui";
import { ALL_ITEMS } from "./nav";

/**
 * Every route in the shell resolves to something. An unbuilt screen says what
 * it will answer and what it replaces — never a blank pane, and never a mock
 * table standing in for real output.
 */
export default function Pending() {
  const { pathname } = useLocation();
  const here = ALL_ITEMS.find((i) => i.to === pathname);
  return (
    <Empty icon={Compass} title={here ? `${here.label} — not built yet` : "No such screen"}>
      {here
        ? <>This screen answers: {here.hint.toLowerCase()}. It reproduces <em>{here.was}</em> from the source kit. The shell and the component kit are done; screens land one at a time.</>
        : <>Press <kbd className="ga-kbd">⌘</kbd> <kbd className="ga-kbd">K</kbd> to jump to one that exists.</>}
    </Empty>
  );
}
