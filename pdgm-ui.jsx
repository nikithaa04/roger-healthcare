// Shared UI atoms — dark theme, purple accent
const { useState, useRef, useEffect } = React;

const PURPLE = {
  600: "#7c3aed",
  500: "#8b5cf6",
  400: "#a78bfa",
  300: "#c4b5fd",
  200: "#ddd6fe",
};

function Badge({ tone = "slate", size = "sm", children, className = "", dot = false }) {
  const tones = {
    slate:  { bg: "bg-slate-100",     text: "text-slate-700",   ring: "ring-slate-200",     dot: "bg-slate-500" },
    purple: { bg: "bg-violet-100",    text: "text-violet-700",  ring: "ring-violet-200",    dot: "bg-violet-500" },
    green:  { bg: "bg-emerald-100",   text: "text-emerald-700", ring: "ring-emerald-200",   dot: "bg-emerald-500" },
    amber:  { bg: "bg-amber-100",     text: "text-amber-700",   ring: "ring-amber-200",     dot: "bg-amber-500" },
    red:    { bg: "bg-rose-100",      text: "text-rose-700",    ring: "ring-rose-200",      dot: "bg-rose-500" },
    solid:  { bg: "bg-violet-600",    text: "text-white",       ring: "ring-violet-500",    dot: "bg-white" },
    ghost:  { bg: "bg-transparent",   text: "text-slate-500",   ring: "ring-slate-200",     dot: "bg-slate-400" },
  };
  const sizes = {
    xs: "text-[10px] px-1.5 py-[2px]",
    sm: "text-[10.5px] px-2 py-[3px]",
    md: "text-[11px] px-2.5 py-[4px]",
  };
  const t = tones[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium uppercase tracking-wide ${t.bg} ${t.text} ring-1 ring-inset ${t.ring} ${sizes[size]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />}
      {children}
    </span>
  );
}

// Dashboard card — generous radius (16px), dark bg, hairline border
function Card({ children, className = "", accent = false, padding = "p-5" }) {
  const base = accent
    ? "bg-violet-600 text-white border-violet-500/40"
    : "bg-white text-slate-800 border-slate-200";
  return (
    <section className={`rounded-2xl border ${base} ${padding} ${className}`}>
      {children}
    </section>
  );
}

function CardHeader({ title, meta, action, accent }) {
  return (
    <header className="flex items-start justify-between gap-3 mb-4">
      <div className="min-w-0 flex-1">
        <h3 className={`text-[14px] font-semibold truncate ${accent ? "text-white" : "text-slate-900"}`}>{title}</h3>
        {meta && <div className={`text-[11px] mt-0.5 truncate ${accent ? "text-violet-100/80" : "text-slate-500"}`}>{meta}</div>}
      </div>
      <div className="shrink-0">{action}</div>
    </header>
  );
}

function Segmented({ options, value, onChange, ariaLabel }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex bg-slate-100 border border-slate-200 rounded-full p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button key={opt.value} role="radio" aria-checked={active} onClick={() => onChange(opt.value)}
            className={`px-3 py-1 text-[11px] font-medium rounded-full transition-colors ${
              active ? "bg-violet-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// Donut/ring component — replicates the hero ring style
function RingScore({ value, max, label, size = 200, stroke = 16 }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * pct;
  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={stroke} strokeLinecap="round" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="white" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          style={{ transition: "stroke-dasharray 0.6s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label}
      </div>
    </div>
  );
}

function ScoreSlider({ item, value, onChange }) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3 py-2 group">
      <div className="min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[12px] text-slate-700 font-medium truncate">{item.label}</span>
          <span className="text-[10px] font-mono text-slate-400">{item.code}</span>
        </div>
        <input type="range" min="0" max={item.max} step="1" value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          className="pdgm-slider w-full" aria-label={item.label} />
        <div className="text-[10.5px] text-slate-500 leading-snug mt-1 line-clamp-1 group-hover:line-clamp-none">
          {item.levels[value]}
        </div>
      </div>
      <div className="flex items-start gap-1 pt-0.5">
        <input type="number" min="0" max={item.max} value={value}
          onChange={(e) => onChange(Math.max(0, Math.min(item.max, parseInt(e.target.value || "0", 10))))}
          className="w-9 text-center font-mono tabular-nums text-[12px] font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md py-1 focus:outline-none focus:border-violet-500"
        />
        <span className="text-[10px] font-mono text-slate-400 tabular-nums pt-1.5">/{item.max}</span>
      </div>
    </div>
  );
}

function ComboBox({ options, value, onSelect, placeholder, debounceMs = 200 }) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), debounceMs);
    return () => clearTimeout(t);
  }, [query, debounceMs]);

  useEffect(() => {
    function onDoc(e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const q = debounced.trim().toLowerCase();
  const filtered = q
    ? options.filter((o) => o.code.toLowerCase().includes(q) || o.desc.toLowerCase().includes(q)).slice(0, 8)
    : options.slice(0, 8);

  function handleKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, filtered.length - 1)); setOpen(true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (filtered[activeIdx]) { onSelect(filtered[activeIdx]); setQuery(""); setOpen(false); } }
    else if (e.key === "Escape") { setOpen(false); }
  }

  return (
    <div className="relative" ref={wrapRef}>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
        </svg>
        <input type="text"
          value={value && !open ? `${value.code} — ${value.desc}` : query}
          placeholder={placeholder}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActiveIdx(0); }}
          onFocus={() => { setOpen(true); if (value) setQuery(""); }}
          onKeyDown={handleKey}
          className="w-full pl-9 pr-3 py-2.5 text-[12.5px] bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white" />
      </div>
      {open && filtered.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-72 overflow-auto">
          {filtered.map((opt, i) => (
            <button key={opt.code}
              onMouseEnter={() => setActiveIdx(i)}
              onClick={() => { onSelect(opt); setQuery(""); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-[12px] flex items-baseline gap-2 ${i === activeIdx ? "bg-violet-50" : ""}`}>
              <span className="font-mono text-slate-900 shrink-0 w-16">{opt.code}</span>
              <span className="text-slate-600 truncate">{opt.desc}</span>
              <span className="ml-auto text-[10px] font-mono text-violet-600 shrink-0">{opt.group}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Badge, Card, CardHeader, Segmented, RingScore, ScoreSlider, ComboBox });
