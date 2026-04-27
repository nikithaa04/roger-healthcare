// Left card — Patient Assessment (compact dark form)
const { useState: useStateL, useMemo: useMemoL } = React;

function LeftPanel({ state, setState }) {
  const { ICD10_PRIMARY, COMORBIDITIES, OASIS_ITEMS, CLINICAL_GROUPS } = window.PDGM_DATA;
  const { functionalLevel, comorbidityLevel } = window.PDGM_ENGINE;
  const [tab, setTab] = useStateL("function");
  const [comorbQuery, setComorbQuery] = useStateL("");

  const functionalTotal = useMemoL(() => Object.values(state.functionalScores).reduce((a, b) => a + b, 0), [state.functionalScores]);
  const fLevel = functionalLevel(functionalTotal);
  const cLevel = comorbidityLevel(state.comorbidityCodes);

  const filteredComorb = useMemoL(() => {
    const q = comorbQuery.trim().toLowerCase();
    if (!q) return COMORBIDITIES.slice(0, 8);
    return COMORBIDITIES.filter((c) => c.code.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)).slice(0, 10);
  }, [comorbQuery]);

  function toggleComorb(code) {
    setState((s) => {
      const has = s.comorbidityCodes.includes(code);
      return { ...s, comorbidityCodes: has ? s.comorbidityCodes.filter((c) => c !== code) : [...s.comorbidityCodes, code] };
    });
  }
  function setScore(code, value) {
    setState((s) => ({ ...s, functionalScores: { ...s.functionalScores, [code]: value } }));
  }

  return (
    <Card className="h-full flex flex-col" padding="p-5">
      <CardHeader title="Patient Assessment" meta="OASIS-E inputs · Margaret Reyes · 78F"
        action={<Badge tone="purple" size="xs" dot>30-DAY</Badge>} />

      {/* Diagnosis search at the top */}
      <ComboBox options={ICD10_PRIMARY} value={state.primaryDx}
        onSelect={(opt) => setState((s) => ({ ...s, primaryDx: opt }))}
        placeholder="Search ICD-10 (primary diagnosis)" />
      {state.primaryDx && (
        <div className="mt-2 flex items-center justify-between px-3 py-2 bg-violet-50 border border-violet-200 rounded-xl">
          <div className="min-w-0">
            <div className="text-[9.5px] uppercase tracking-wider text-violet-700 font-semibold">Clinical Group</div>
            <div className="text-[12.5px] font-medium text-slate-900 truncate">{CLINICAL_GROUPS[state.primaryDx.group].name}</div>
          </div>
          <span className="font-mono text-[11.5px] font-semibold text-white px-2 py-0.5 bg-violet-600 rounded-md">{state.primaryDx.group}</span>
        </div>
      )}

      {/* Tab pills */}
      <div className="flex gap-1.5 mt-4 mb-3">
        {[
          { v: "function", l: "Function", count: `${functionalTotal}/28`, level: fLevel },
          { v: "comorb",   l: "Comorbidities", count: state.comorbidityCodes.length, level: cLevel },
          { v: "episode",  l: "Episode" },
        ].map((t) => (
          <button key={t.v} onClick={() => setTab(t.v)}
            className={`px-3 py-1.5 text-[11.5px] rounded-full transition-colors flex items-center gap-1.5 ${
              tab === t.v ? "bg-slate-900 text-white font-semibold" : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}>
            {t.l}
            {t.count !== undefined && <span className="font-mono text-[10px] opacity-70">{t.count}</span>}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pdgm-scroll -mr-2 pr-2">
        {tab === "function" && (
          <div className="divide-y divide-slate-100">
            {OASIS_ITEMS.map((item) => (
              <ScoreSlider key={item.code} item={item} value={state.functionalScores[item.code] ?? 0} onChange={(v) => setScore(item.code, v)} />
            ))}
          </div>
        )}

        {tab === "comorb" && (
          <div>
            <input type="text" value={comorbQuery} onChange={(e) => setComorbQuery(e.target.value)}
              placeholder="Filter comorbidities…"
              className="w-full px-3 py-2 text-[12px] bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white mb-2" />
            <div className="space-y-1">
              {filteredComorb.map((c) => {
                const checked = state.comorbidityCodes.includes(c.code);
                return (
                  <label key={c.code}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-[12px] border transition-colors ${
                      checked ? "bg-violet-50 border-violet-200" : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleComorb(c.code)} className="w-3.5 h-3.5 accent-violet-600" />
                    <span className="font-mono text-slate-700 shrink-0 w-16 text-[10.5px]">{c.code}</span>
                    <span className="text-slate-700 truncate flex-1">{c.desc}</span>
                    {c.highAcuity && <Badge tone="red" size="xs">HI</Badge>}
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {tab === "episode" && (
          <div className="space-y-4">
            <Field label="Admission Source" hint="Hospital/SNF in past 14 days?">
              <Segmented value={state.admission} onChange={(v) => setState((s) => ({ ...s, admission: v }))}
                options={[{ value: "COMMUNITY", label: "Community" }, { value: "INSTITUTIONAL", label: "Institutional" }]} />
            </Field>
            <Field label="Period Timing" hint="First 30-day period or subsequent?">
              <Segmented value={state.timing} onChange={(v) => setState((s) => ({ ...s, timing: v }))}
                options={[{ value: "EARLY", label: "Early" }, { value: "LATE", label: "Late" }]} />
            </Field>
            <Field label="Skilled Visits" hint="Used for LUPA threshold check">
              <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
                <button onClick={() => setState((s) => ({ ...s, visitCount: Math.max(0, s.visitCount - 1) }))} className="px-3 py-1.5 text-slate-700 hover:bg-slate-200">−</button>
                <span className="w-10 text-center font-mono tabular-nums font-semibold text-slate-900 text-[13px]">{state.visitCount}</span>
                <button onClick={() => setState((s) => ({ ...s, visitCount: s.visitCount + 1 }))} className="px-3 py-1.5 text-slate-700 hover:bg-slate-200">+</button>
              </div>
            </Field>
          </div>
        )}
      </div>
    </Card>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-[11.5px] text-slate-900 font-medium">{label}</div>
        {hint && <div className="text-[10.5px] text-slate-500 mt-0.5">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

window.LeftPanel = LeftPanel;
