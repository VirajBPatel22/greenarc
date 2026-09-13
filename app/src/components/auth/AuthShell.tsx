import { Link } from "react-router-dom";

import { useAssessment } from "@/api/assessment";
import { fmtInt, fmtPct, fmtT } from "@/data/assessment";
import { useFigures } from "@/data/figures";

interface AuthShellProps {
  children: React.ReactNode;
}

/** Figma 20122:33286 split: 720 cover + 560 form, 64px gap, 24px cover radius. */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4 sm:p-5">
      <div className="flex w-full max-w-[1395px] items-center gap-8 lg:gap-16">
        <Cover />
        <div className="mx-auto w-full max-w-[560px] py-8">{children}</div>
      </div>
    </div>
  );
}

export function BrandMark({ size = "auth", linked = true }: { size?: "auth" | "splash"; linked?: boolean }) {
  const mark = size === "splash" ? 72 : 38;
  const type = size === "splash" ? "text-[48px]" : "text-[18px]";
  const inner = (
    <>
      <img src="/mark.svg" alt="" width={mark} height={Math.round(mark * 0.88)} />
      <span className={`${type} font-medium tracking-tight`}>GreenArc</span>
    </>
  );
  if (!linked) {
    return <span className="inline-flex items-center gap-3 text-black">{inner}</span>;
  }
  return (
    <Link to="/welcome" className="inline-flex items-center gap-3 text-black">
      {inner}
    </Link>
  );
}

function Cover() {
  const a = useAssessment();
  const { kpi } = useFigures();
  const facility = a.facility;
  return (
    <div className="relative hidden h-[min(980px,calc(100vh-2.5rem))] w-[720px] shrink-0 overflow-hidden rounded-[24px] bg-[#2b8fa6] lg:block">
      <img
        src="/auth/cover.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0b2a33]/90 via-[#0b2a33]/45 to-transparent" />

      <div className="absolute left-8 top-8 flex items-center gap-3 text-white">
        <img src="/mark-white.svg" alt="" width={38} height={33} />
        <span className="text-[18px] font-medium tracking-tight">GreenArc</span>
      </div>

      <div className="absolute inset-x-8 bottom-8 text-white">
        <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-white/70">
          Carbon MRI · {facility.district}
        </p>
        <h2 className="mt-3 max-w-[520px] text-[40px] font-medium leading-[1.1] tracking-[-0.02em]">
          {facility.name}
        </h2>
        <p className="mt-3 max-w-[460px] text-[15px] leading-[1.55] text-white/75">
          {facility.contractDemandKva} kVA contract demand · {facility.productOutput.value} {facility.productOutput.unit} a year.
          Every figure below is computed from the bill and the plant graph, with a provenance tier attached.
        </p>
        <dl className="mt-8 grid grid-cols-3 divide-x divide-white/20 border-t border-white/25">
          <Stat k="Baseline" v={fmtT(a.emissions.baselineT)} u="tCO₂e" />
          <Stat k="Closure gap" v={fmtPct(a.closure.rho)} u={`${fmtInt(a.closure.gapKwh)} kWh`} />
          <Stat k="Identified saving" v={kpi.freeAbatement.value} u="per year" />
        </dl>
      </div>
    </div>
  );
}

function Stat({ k, v, u }: { k: string; v: string; u: string }) {
  return (
    <div className="px-4 pt-4 first:pl-0 last:pr-0">
      <dt className="text-[11px] uppercase tracking-[0.1em] text-white/60">{k}</dt>
      <dd className="mt-1.5 text-[26px] font-medium leading-none tabular-nums text-white">{v}</dd>
      <dd className="mt-1.5 text-[12px] text-white/65">{u}</dd>
    </div>
  );
}
