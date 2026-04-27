// Center card — dark navy/violet hero with payment ring + breakdown row
function CenterPanel({ derived, state }) {
  const { CLINICAL_GROUPS, PDGM_CONSTANTS } = window.PDGM_DATA;
  const noDx = !state.primaryDx;
  const minPay = PDGM_CONSTANTS.PAYMENT_RANGE_MIN;
  const maxPay = PDGM_CONSTANTS.PAYMENT_RANGE_MAX;

  const fLevelTone = { LOW: "green", MEDIUM: "amber", HIGH: "red" }[derived.functional];
  const cLevelTone = { NONE: "slate", LOW: "green", HIGH: "amber" }[derived.comorbidity];

  return (
    <div className="h-full grid grid-rows-[auto_1fr_auto] gap-4 min-h-0">
      {/* HERO - dark navy/violet section */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f0f1a 0%, #1e1040 50%, #0d0d1f 100%)",
          boxShadow: "0 0 40px rgba(139,92,246,0.18), 0 4px 24px rgba(0,0,0,0.4)",
          borderRadius: "16px",
          border: "1px solid rgba(139,92,246,0.2)",
          padding: "24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* glow blob */}
        <div style={{
          position: "absolute", top: "-40px", right: "-40px",
          width: "180px", height: "180px",
          background: "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* pill header row */}
        <div className="flex items-center justify-between mb-4" style={{ position: "relative" }}>
          <div className="flex items-center gap-2.5">
            {/* numbered tile */}
            <span style={{
              background: "rgba(139,92,246,0.18)",
              border: "1px solid rgba(139,92,246,0.35)",
              borderRadius: "8px",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "10px",
              fontWeight: 700,
              color: "#c4b5fd",
              padding: "3px 7px",
              letterSpacing: "0.05em",
            }}>01</span>
            {/* pill title */}
            <span style={{
              background: "rgba(139,92,246,0.15)",
              border: "1px solid rgba(139,92,246,0.28)",
              borderRadius: "999px",
              fontSize: "10.5px",
              fontWeight: 600,
              color: "#ddd6fe",
              padding: "3px 12px",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}>Estimated Reimbursement</span>
          </div>
          {/* HIPPS chip */}
          <span style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "11px",
            color: "rgba(221,214,254,0.85)",
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "8px",
            padding: "3px 10px",
          }}>{derived.hipps}</span>
        </div>

        {/* meta label */}
        <div style={{ fontSize: "10px", color: "rgba(196,181,253,0.55)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "16px", position: "relative" }}>
          CY25 base rate · 30-day
        </div>

        <div className="flex items-center gap-6" style={{ position: "relative" }}>
          <RingScore value={derived.payment} max={maxPay} size={180} stroke={16}
            label={
              <div className="text-center">
                <div className="text-[36px] font-bold text-white tabular-nums leading-none font-mono">
                  ${noDx ? "—" : derived.payment.toLocaleString()}
                </div>
                <div className="text-[10px] uppercase tracking-wider mt-1" style={{ color: "rgba(196,181,253,0.7)" }}>30-day</div>
              </div>
            }
          />
          <div className="flex-1 min-w-0 space-y-3">
            <DarkStat label="Weight" value={derived.weight.toFixed(4)} />
            <DarkStat label="Base Rate" value={`$${PDGM_CONSTANTS.BASE_RATE.toLocaleString()}`} />
            <DarkStat label="Visits" value={`${state.visitCount}`} />
            {state.primaryDx && (() => {
              const groupAvg = Math.round(PDGM_CONSTANTS.BASE_RATE * CLINICAL_GROUPS[state.primaryDx.group].baseWeight);
              const delta = derived.payment - groupAvg;
              const sign = delta >= 0 ? "↑" : "↓";
              return (
                <div className="flex items-center justify-between gap-2 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                  <span style={{ fontSize: "10.5px", color: "rgba(196,181,253,0.65)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>vs. Avg</span>
                  <span className="font-mono tabular-nums truncate" style={{ fontSize: "12.5px", fontWeight: 600, color: "#fff" }}>
                    {sign} ${Math.abs(delta).toLocaleString()}
                  </span>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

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

function DarkStat({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span style={{ fontSize: "10.5px", color: "rgba(196,181,253,0.65)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{label}</span>
      <span className="font-mono tabular-nums truncate" style={{ fontSize: "13px", fontWeight: 600, color: "#ede9fe" }}>{value}</span>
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
