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
    <div className="relative hidden h-[min(980px,calc(100vh-2.5rem))] w-[720px] shrink-0 overflow-hidden rounded-[24px] bg-gradient-to-b from-[#F4F7FF] to-neutral-50 lg:block">
      <div className="absolute left-[165px] top-[281px] h-[488px] w-[412px] rounded-full bg-brand-600/15 blur-[100px]" />
      <div className="absolute left-5 top-7">
        <BrandMark />
      </div>
      <div className="absolute inset-x-10 bottom-16 rounded-[20px] border border-white/80 bg-white/80 p-8 shadow-xl backdrop-blur">
        <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-brand-600">Carbon MRI</p>
        <h2 className="mt-2 text-[28px] font-medium leading-[1.3] text-black">
          {facility.name}
        </h2>
        <p className="mt-2 text-[14px] text-ui-muted">
          {facility.district} · {facility.contractDemandKva} kVA · {facility.productOutput.value} {facility.productOutput.unit}/yr
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-3">
          <Stat k="Baseline" v={fmtT(a.emissions.baselineT)} u="tCO₂e" />
          <Stat k="Closure gap" v={fmtPct(a.closure.rho)} u={`${fmtInt(a.closure.gapKwh)} kWh`} />
          <Stat k="Identified" v={kpi.freeAbatement.value} u="/ yr" />
        </dl>
      </div>
    </div>
  );
}

function Stat({ k, v, u }: { k: string; v: string; u: string }) {
  return (
    <div className="rounded-xl bg-white p-3">
      <dt className="text-[11px] text-ui-muted">{k}</dt>
      <dd className="mt-1 text-[18px] font-medium text-black">{v}</dd>
      <dd className="text-[12px] text-ui-muted">{u}</dd>
    </div>
  );
}
