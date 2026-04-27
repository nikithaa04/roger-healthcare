// Right column — split into 2 stacked cards: top stats + trend
function RightPanel({ derived, state, setState }) {
  const { OASIS_ITEMS } = window.PDGM_DATA;
  const { comorbidityGap } = window.PDGM_ENGINE;
  const noDx = !state.primaryDx;

  const ranked = [...derived.whatIf].filter((w) => !w.atMax).sort((a, b) => b.paymentDelta - a.paymentDelta);
  const top3 = ranked.slice(0, 3);
  const maxDelta = Math.max(1, ...derived.whatIf.map((w) => w.paymentDelta));
  const totalUpside = ranked.reduce((a, b) => a + Math.max(0, b.paymentDelta), 0);

  const gapSuggestions = state.primaryDx ? comorbidityGap(state.primaryDx.group, state.comorbidityCodes) : [];

  return (
    <div className="h-full grid grid-rows-[auto_1fr] gap-4 min-h-0">
      {/* Top: Total upside KPI */}
      <Card padding="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11.5px] text-slate-500">Total Upside</div>
            <div className="font-mono text-[28px] font-bold text-slate-900 tabular-nums leading-tight">
              +${totalUpside.toLocaleString()}
            </div>
          </div>
          <Badge tone="purple" size="sm" dot>↑ ALL</Badge>
        </div>
      </Card>

      {/* Bottom: Risk Analyzer */}
      <Card className="flex flex-col min-h-0" padding="p-5">
        <CardHeader title="Risk Analyzer" meta="documentation gaps ranked by $ impact" />

        {noDx ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
              </svg>
            </div>
            <div className="text-[12.5px] text-slate-700 font-medium">Select a primary diagnosis</div>
            <div className="text-[11px] text-slate-500 mt-1 max-w-[220px]">Risk analysis activates once a clinical group is assigned.</div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto pdgm-scroll -mr-2 pr-2 space-y-4">
            {/* Top 3 functional */}
            <div className="space-y-2">
              {top3.map((w, i) => {
                const item = OASIS_ITEMS.find((it) => it.code === w.itemCode);
                function applySuggestion() {
                  setState((s) => ({ ...s, functionalScores: { ...s.functionalScores, [w.itemCode]: w.nextScore } }));
                }
                return (
                  <div key={w.itemCode} className="bg-slate-50 border border-slate-200 rounded-xl p-3 hover:border-violet-300 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono font-semibold text-violet-600 tabular-nums">#{i + 1}</span>
                        <span className="text-[12.5px] font-medium text-slate-900 truncate">{w.label}</span>
                        {w.crossesThreshold && <Badge tone="purple" size="xs">TIER↑</Badge>}
                      </div>
                      <span className="font-mono text-[14px] font-bold text-violet-700 tabular-nums shrink-0">
                        +${w.paymentDelta.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                      <span className="font-mono">{w.itemCode} · {w.currentScore}→{w.nextScore}</span>
                      <button onClick={applySuggestion}
                        className="text-[10.5px] font-medium px-2 py-0.5 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-violet-600 hover:text-white hover:border-violet-600 transition-colors">
                        Apply →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bar chart for all 7 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Distribution</span>
                <span className="text-[10px] text-slate-400">7 items</span>
              </div>
              <div className="space-y-1.5">
                {derived.whatIf.map((w) => {
                  const pct = w.paymentDelta > 0 ? (w.paymentDelta / maxDelta) * 100 : 0;
                  return (
                    <div key={w.itemCode} className="flex items-center gap-2 text-[10.5px]">
                      <span className="w-24 shrink-0 truncate text-slate-600">{w.label}</span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-500 transition-all duration-300" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-12 text-right font-mono tabular-nums text-slate-600 shrink-0">
                        {w.atMax ? "—" : `+$${w.paymentDelta}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Comorbidity gap */}
            {gapSuggestions.length > 0 && state.comorbidityCodes.length <= 1 && (
              <div className="rounded-2xl p-4 relative overflow-hidden"
                style={{ background: "linear-gradient(180deg, #1a1230 0%, #110a22 100%)" }}>
                {/* glow at the bottom */}
                <div className="pointer-events-none absolute -bottom-12 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full opacity-60"
                  style={{ background: "radial-gradient(closest-side, #7c3aed 0%, transparent 70%)" }} />

                {/* corner step badge */}
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/30 ring-1 ring-violet-400/40 flex items-center justify-center font-mono text-[11px] font-semibold text-violet-200">
                    02
                  </div>
                  <Badge tone="purple" size="xs" dot>REVIEW</Badge>
                </div>

                {/* Pill header */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-full ring-1 ring-violet-300/30 bg-violet-900/20 mb-3">
                  <svg className="w-3.5 h-3.5 text-violet-200 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M6 3v6a4 4 0 0 0 8 0V3" />
                    <path d="M6 3h2M12 3h2" />
                    <path d="M10 13v3a5 5 0 0 0 5 5h0a4 4 0 0 0 4-4v-2" />
                    <circle cx="19" cy="11" r="2" />
                  </svg>
                  <span className="font-mono text-[11.5px] tracking-wide text-violet-100 font-medium">Comorbidity Gap</span>
                </div>

                {/* Tree of suggestions */}
                <div className="relative pl-8">
                  {/* vertical trunk */}
                  <span className="absolute left-3 top-0 bottom-3 w-px bg-violet-300/30" aria-hidden />

                  {gapSuggestions.map((c, i) => {
                    const checked = state.comorbidityCodes.includes(c.code);
                    return (
                      <div key={c.code} className="relative flex items-center gap-2 py-1.5 group">
                        {/* L-connector */}
                        <span className="absolute left-[-20px] top-1/2 w-4 h-3 -translate-y-full">
                          <span className="absolute left-0 bottom-0 w-px h-full bg-violet-300/30" />
                          <span className="absolute left-0 bottom-0 h-px w-full bg-violet-300/30" />
                        </span>
                        <span className="font-mono text-[11.5px] text-violet-300 shrink-0 w-14 tabular-nums">{c.code}</span>
                        <span className="font-mono text-[11.5px] text-violet-100 truncate flex-1">{c.desc}</span>
                        <button
                          onClick={() => setState((s) => s.comorbidityCodes.includes(c.code) ? s : ({ ...s, comorbidityCodes: [...s.comorbidityCodes, c.code] }))}
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full transition-colors shrink-0 ${
                            checked
                              ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/30"
                              : "bg-white/5 text-violet-200 ring-1 ring-violet-300/20 hover:bg-violet-500 hover:text-white hover:ring-violet-400 opacity-0 group-hover:opacity-100"
                          }`}>
                          {checked ? "✓ added" : "+ add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

window.RightPanel = RightPanel;
