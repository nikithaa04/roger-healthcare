// Center card — purple hero with payment ring + breakdown row
function CenterPanel({ derived, state }) {
  const { CLINICAL_GROUPS, PDGM_CONSTANTS } = window.PDGM_DATA;
  const noDx = !state.primaryDx;
  const minPay = PDGM_CONSTANTS.PAYMENT_RANGE_MIN;
  const maxPay = PDGM_CONSTANTS.PAYMENT_RANGE_MAX;

  const fLevelTone = { LOW: "green", MEDIUM: "amber", HIGH: "red" }[derived.functional];
  const cLevelTone = { NONE: "slate", LOW: "green", HIGH: "amber" }[derived.comorbidity];

  return (
    <div className="h-full grid grid-rows-[auto_1fr_auto] gap-4 min-h-0">
      {/* HERO - purple card */}
      <Card accent padding="p-6">
        <CardHeader accent title="Estimated Reimbursement"
          meta="CY25 base rate · 30-day"
          action={<span className="font-mono text-[11px] text-white/80 px-2 py-0.5 bg-white/15 rounded-md">{derived.hipps}</span>}
        />
        <div className="flex items-center gap-6">
          <RingScore value={derived.payment} max={maxPay} size={180} stroke={16}
            label={
              <div className="text-center">
                <div className="text-[36px] font-bold text-white tabular-nums leading-none font-mono">
                  ${noDx ? "—" : derived.payment.toLocaleString()}
                </div>
                <div className="text-[10px] text-violet-100/80 uppercase tracking-wider mt-1">30-day</div>
              </div>
            }
          />
          <div className="flex-1 min-w-0 space-y-3">
            <Stat label="Weight" value={derived.weight.toFixed(4)} />
            <Stat label="Base Rate" value={`$${PDGM_CONSTANTS.BASE_RATE.toLocaleString()}`} />
            <Stat label="Visits" value={`${state.visitCount}`} />
            {state.primaryDx && (() => {
              const groupAvg = Math.round(PDGM_CONSTANTS.BASE_RATE * CLINICAL_GROUPS[state.primaryDx.group].baseWeight);
              const delta = derived.payment - groupAvg;
              const sign = delta >= 0 ? "↑" : "↓";
              return (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                  <span className="text-[10.5px] text-violet-100/80 uppercase tracking-wider whitespace-nowrap">vs. Avg</span>
                  <span className="font-mono text-[12.5px] font-semibold text-white tabular-nums truncate">
                    {sign} ${Math.abs(delta).toLocaleString()}
                  </span>
                </div>
              );
            })()}
          </div>
        </div>
      </Card>

      {/* PDGM 5-dimension breakdown row */}
      <Card padding="p-5">
        <CardHeader title="PDGM Group Breakdown" meta="5 dimensions · 432 cells" />
        <div className="flex flex-col gap-1.5">
          <DimRow label="Timing"     value={derived.timing}     sublabel={derived.timing === "EARLY" ? "First period" : "Subsequent"} />
          <DimRow label="Source"     value={derived.admission}  sublabel={derived.admission === "COMMUNITY" ? "Community" : "Institutional"} />
          <DimRow label="Clinical"   value={state.primaryDx ? state.primaryDx.group : "—"} sublabel={state.primaryDx ? CLINICAL_GROUPS[state.primaryDx.group].name : "Select dx"} highlight />
          <DimRow label="Functional" value={derived.functional} sublabel={`${derived.functionalTotal}/28 pts`} tone={fLevelTone} />
          <DimRow label="Comorbid"   value={derived.comorbidity} sublabel={`${state.comorbidityCodes.length} coded`} tone={cLevelTone} />
        </div>
      </Card>

      {/* LUPA */}
      <Card padding="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${derived.lupa.atRisk ? "bg-rose-500" : "bg-emerald-500"}`} />
            <div>
              <div className="text-[12.5px] font-semibold text-slate-900">
                {derived.lupa.atRisk ? "LUPA Risk Detected" : "LUPA Threshold Met"}
              </div>
              <div className="text-[11px] text-slate-500">
                {state.visitCount} of {derived.lupa.threshold || "—"} visits · {state.primaryDx?.group ?? "—"}
              </div>
            </div>
          </div>
          {derived.lupa.atRisk ? (
            <div className="text-right">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">Δ exposure</div>
              <div className="font-mono text-[14px] font-bold text-rose-600 tabular-nums">
                −${(derived.payment - derived.lupa.lupaPayment).toLocaleString()}
              </div>
            </div>
          ) : (
            <Badge tone="green" size="sm" dot>SAFE</Badge>
          )}
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[10.5px] text-violet-100/80 uppercase tracking-wider whitespace-nowrap">{label}</span>
      <span className="font-mono text-[13px] font-semibold text-white tabular-nums truncate">{value}</span>
    </div>
  );
}

function DimCell({ label, value, sublabel, tone = "slate", highlight }) {
  const valueTones = {
    slate: "text-slate-900", green: "text-emerald-700", amber: "text-amber-700", red: "text-rose-700",
  };
  return (
    <div className={`px-3 py-2.5 rounded-lg min-w-0 overflow-hidden ${highlight ? "bg-violet-50 border border-violet-200" : "bg-slate-50 border border-slate-200"}`}>
      <div className="text-[9.5px] text-slate-500 font-medium uppercase tracking-wider mb-1">{label}</div>
      <div className={`font-mono font-bold text-[12px] tabular-nums ${valueTones[tone]} truncate`}>{value}</div>
      <div className="text-[10px] text-slate-500 mt-0.5 truncate">{sublabel}</div>
    </div>
  );
}

function DimRow({ label, value, sublabel, tone = "slate", highlight }) {
  const valueTones = {
    slate: "text-slate-900", green: "text-emerald-700", amber: "text-amber-700", red: "text-rose-700",
  };
  const dotTones = {
    slate: "bg-slate-400", green: "bg-emerald-500", amber: "bg-amber-500", red: "bg-rose-500",
  };
  return (
    <div className={`flex items-center gap-3 px-3 py-2 rounded-lg ${highlight ? "bg-violet-50 border border-violet-200" : "bg-slate-50 border border-slate-200"}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${highlight ? "bg-violet-500" : dotTones[tone]}`} />
      <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider w-20 shrink-0">{label}</span>
      <span className={`font-mono font-bold text-[12px] tabular-nums ${valueTones[tone]} ${highlight ? "text-violet-700" : ""} flex-1 min-w-0 truncate`}>{value}</span>
      <span className="text-[10.5px] text-slate-500 truncate">{sublabel}</span>
    </div>
  );
}

window.CenterPanel = CenterPanel;
