import { ClockCountdown, Gear, Power, Thermometer } from "@phosphor-icons/react";

import { Check, type CheckSpec } from "@/components/check/Check";
import {
  MetricCard, MetricPill, MetricRow, MetricValue,
} from "@/components/dashboard/MetricCard";
import { METRIC } from "@/design/layout";

/**
 * The metric row audit. Reference is `metrics` inside Figma node
 * `20165:34889`, which sits at 301,111 in the 1440x1024 screen render and
 * measures 1100x120: four 260x120 cards, 20 apart.
 *
 * The comparison renders the source's own labels and numbers, so `side` and
 * `overlay` measure the card rather than our content.
 */
const SPEC: CheckSpec = {
  node: "20165:34889",
  frame: [1100, METRIC.height],
  crop: [301, 111],
  render: "/figma/screens/dashboard.png",
  renderSize: [1440, 1024],
  parts: (root) => {
    const cards = [...root.querySelectorAll("article")];
    const first = cards[0];
    return {
      row: root.querySelector(":scope > div"),
      "card 1": first,
      "card 1 head": first?.children[0],
      "card 1 tile": first?.children[0]?.children[0],
      "card 1 value": first?.children[1],
      "card 4 pill": cards[3]?.children[1],
    };
  },
  rhythm: (root) => ({ cards: [...root.querySelectorAll("article")] }),
};

/**
 * The source's own four cards — its labels, numbers and Phosphor icons — so the
 * comparison measures the card rather than our content or our icon choices.
 */
export default function MetricsCheck() {
  return (
    <Check spec={SPEC}>
      <MetricRow>
        <MetricCard icon={Thermometer} label="Temperature" sub="Current Temperature">
          <MetricValue value="43" unit="Celcius" />
        </MetricCard>
        <MetricCard icon={ClockCountdown} label="Runtime" sub="Total Runtime">
          <MetricValue value="12.000" unit="hrs" />
        </MetricCard>
        <MetricCard icon={Gear} label="Output" sub="Total Output">
          <MetricValue value="11.212.800" unit="m³" />
        </MetricCard>
        <MetricCard icon={Power} label="Status">
          <MetricPill>ON</MetricPill>
        </MetricCard>
      </MetricRow>
    </Check>
  );
}
