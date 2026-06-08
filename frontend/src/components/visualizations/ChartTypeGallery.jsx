import React, { useState, useMemo, useEffect, useRef } from "react";
import { Search, Star, ChevronRight, ChevronLeft, Check } from "lucide-react";
import {
  CHART_CATALOG,
  CHART_CATEGORIES,
  PRESET_MAP,
  sanitizeConfigForType,
} from "../../lib/chartPresets";
import {
  BarChart3, LineChart, TrendingUp, PieChart, ScatterChart,
  Activity, Layers, Table2, Zap, Globe,
} from "lucide-react";

const CAT_ICON_MAP = { BarChart3, LineChart, TrendingUp, PieChart, ScatterChart, Activity, Layers, Table2, Zap, Globe };

// ── Mini SVG previews ────────────────────────────────────────────────────────
const MINI = {
  bar: (c) => (
    <svg viewBox="0 0 40 28" className="w-full h-full">
      {[{ x:2,y:16,h:12 },{ x:10,y:6,h:22 },{ x:18,y:12,h:16 },{ x:26,y:2,h:26 },{ x:34,y:9,h:19 }].map((b,i)=>(
        <rect key={i} x={b.x} y={b.y} width={6} height={b.h} rx={1.5} fill={c} opacity={0.3+i*0.15} />
      ))}
    </svg>
  ),
  composed: (c) => (
    <svg viewBox="0 0 40 28" className="w-full h-full">
      {[{ x:2,y:14,h:14 },{ x:14,y:8,h:20 },{ x:26,y:11,h:17 }].map((b,i)=>(
        <rect key={i} x={b.x} y={b.y} width={8} height={b.h} rx={1} fill={c} opacity={0.25+i*0.1} />
      ))}
      <path d="M3,22 L14,14 L24,17 L36,5" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="14" cy="14" r="2" fill={c} />
      <circle cx="36" cy="5" r="2" fill={c} />
    </svg>
  ),
  line: (c) => (
    <svg viewBox="0 0 40 28" className="w-full h-full">
      <path d="M2,22 L10,14 L18,18 L26,6 L34,12 L40,4" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {[[10,14],[26,6],[40,4]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.5" fill={c} />)}
    </svg>
  ),
  area: (c) => (
    <svg viewBox="0 0 40 28" className="w-full h-full">
      <defs>
        <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.55" />
          <stop offset="100%" stopColor={c} stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <path d="M0,24 L8,14 L16,20 L24,6 L32,14 L40,8 L40,28 L0,28 Z" fill="url(#ag)"/>
      <path d="M0,24 L8,14 L16,20 L24,6 L32,14 L40,8" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  pie: (c) => (
    <svg viewBox="0 0 28 28" className="w-full h-full">
      <path d="M14,14 L14,2 A12,12 0 0,1 25.5,18 Z" fill={c} opacity={1}/>
      <path d="M14,14 L25.5,18 A12,12 0 0,1 6,24 Z" fill={c} opacity={0.6}/>
      <path d="M14,14 L6,24 A12,12 0 0,1 14,2 Z" fill={c} opacity={0.3}/>
    </svg>
  ),
  donut: (c) => (
    <svg viewBox="0 0 28 28" className="w-full h-full">
      <path d="M14,14 L14,2 A12,12 0 0,1 25.5,18 Z" fill={c} opacity={1}/>
      <path d="M14,14 L25.5,18 A12,12 0 0,1 6,24 Z" fill={c} opacity={0.6}/>
      <path d="M14,14 L6,24 A12,12 0 0,1 14,2 Z" fill={c} opacity={0.3}/>
      <circle cx="14" cy="14" r="6" fill="var(--color-bg-surface)"/>
    </svg>
  ),
  rose: (c) => (
    <svg viewBox="0 0 28 28" className="w-full h-full">
      <path d="M14,14 L14,3 A11,11 0 0,1 23,8 Z" fill={c} opacity={1}/>
      <path d="M14,14 L23,8 A11,11 0 0,1 25,19 Z" fill={c} opacity={0.7}/>
      <path d="M14,14 L25,19 A11,11 0 0,1 6,24 Z" fill={c} opacity={0.45}/>
      <path d="M14,14 L6,24 A11,11 0 0,1 4,9 Z" fill={c} opacity={0.25}/>
      <path d="M14,14 L4,9 A11,11 0 0,1 14,3 Z" fill={c} opacity={0.1}/>
      <circle cx="14" cy="14" r="3" fill="var(--color-bg-surface)"/>
    </svg>
  ),
  nested_donut: (c) => (
    <svg viewBox="0 0 28 28" className="w-full h-full">
      <circle cx="14" cy="14" r="12" fill="none" stroke={c} strokeWidth="3" opacity="0.8"/>
      <circle cx="14" cy="14" r="8" fill="none" stroke={c} strokeWidth="3" opacity="0.5"/>
      <circle cx="14" cy="14" r="4" fill="none" stroke={c} strokeWidth="3" opacity="0.3"/>
    </svg>
  ),
  radar: (c) => (
    <svg viewBox="0 0 32 32" className="w-full h-full">
      <path d="M16,2 L29,11 L24,27 L8,27 L3,11 Z" fill="none" stroke={c} strokeWidth="1" opacity={0.2}/>
      <path d="M16,7 L25,13 L21,23 L11,23 L7,13 Z" fill={c} opacity={0.35} stroke={c} strokeWidth="1.5"/>
    </svg>
  ),
  radial_bar: (c) => (
    <svg viewBox="0 0 32 32" className="w-full h-full">
      <path d="M16,4 A12,12 0 0,1 28,16" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" opacity={0.8}/>
      <path d="M16,7 A9,9 0 0,1 25,16" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" opacity={0.55}/>
      <path d="M16,10 A6,6 0 0,1 22,16" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" opacity={0.3}/>
    </svg>
  ),
  funnel: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <path d="M2,2 L42,2 L36,8 L8,8 Z" fill={c} opacity={1}/>
      <path d="M9,10 L35,10 L31,17 L13,17 Z" fill={c} opacity={0.6}/>
      <path d="M14,19 L30,19 L26,26 L18,26 Z" fill={c} opacity={0.3}/>
    </svg>
  ),
  treemap: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <rect x={0} y={0} width={26} height={18} rx={2} fill={c}/>
      <rect x={28} y={0} width={16} height={18} rx={2} fill={c} opacity={0.5}/>
      <rect x={0} y={20} width={14} height={8} rx={2} fill={c} opacity={0.7}/>
      <rect x={16} y={20} width={10} height={8} rx={2} fill={c} opacity={0.3}/>
      <rect x={28} y={20} width={16} height={8} rx={2} fill={c} opacity={0.4}/>
    </svg>
  ),
  candlestick: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <line x1="10" y1="4" x2="10" y2="24" stroke={c} strokeWidth="1.5"/>
      <rect x="6" y="8" width="8" height="10" fill={c}/>
      <line x1="22" y1="8" x2="22" y2="28" stroke="#ef4444" strokeWidth="1.5"/>
      <rect x="18" y="14" width="8" height="10" fill="#ef4444"/>
      <line x1="34" y1="2" x2="34" y2="22" stroke={c} strokeWidth="1.5"/>
      <rect x="30" y="6" width="8" height="12" fill={c}/>
    </svg>
  ),
  world_map: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <ellipse cx="22" cy="14" rx="20" ry="13" fill="none" stroke={c} strokeWidth="1" opacity={0.2}/>
      <path d="M8,8 Q14,5 20,9 Q26,13 22,18 Q18,22 10,20 Q5,18 8,8 Z" fill={c} opacity={0.6}/>
      <path d="M26,7 Q32,5 36,9 Q40,13 36,18 Q32,22 26,20 Q22,17 26,7 Z" fill={c} opacity={0.35}/>
    </svg>
  ),
  kpi: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <text x="50%" y="58%" textAnchor="middle" fontSize="17" fontWeight="900" fill={c} fontFamily="Inter, sans-serif">42K</text>
      <line x1="8" y1="22" x2="36" y2="22" stroke={c} strokeWidth="1.5" opacity={0.25} strokeLinecap="round"/>
    </svg>
  ),
  table: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <rect x={2} y={2} width={40} height={6} rx={1} fill={c} opacity={0.45}/>
      {[10, 17, 24].map(y => <rect key={y} x={2} y={y} width={40} height={5} rx={1} fill={c} opacity={0.15}/>)}
    </svg>
  ),
  pivot_table: (c) => (
    <svg viewBox="0 0 44 28" className="w-full h-full">
      <rect x={2} y={2} width={40} height={6} rx={1} fill={c} opacity={0.4}/>
      <rect x={2} y={2} width={12} height={26} rx={1} fill={c} opacity={0.3}/>
      {[10,16,22].map(y=>[16,26,36].map(x=>(
        <rect key={`${x}-${y}`} x={x} y={y} width={8} height={4} rx={1} fill={c} opacity={0.12}/>
      )))}
    </svg>
  ),
};

const getMini = (chartType, color) => {
  const fn = MINI[chartType];
  return fn ? fn(color) : MINI.bar(color);
};

// Group catalog by category
const GROUPED = (() => {
  const g = {};
  CHART_CATEGORIES.forEach(cat => { g[cat.id] = { ...cat, items: [] }; });
  CHART_CATALOG.forEach(c => { if (g[c.category]) g[c.category].items.push(c); });
  return CHART_CATEGORIES.map(cat => g[cat.id]).filter(g => g.items.length > 0);
})();

// ── Gallery ──────────────────────────────────────────────────────────────────
export default function ChartTypeGallery({ config, onConfigChange, isCollapsed = false, onToggle }) {
  const activeType = config?.chart_type || "bar";

  const [search, setSearch] = useState("");
  const [openCats, setOpenCats] = useState(() => {
    // Start with the category that contains the active type open
    const activeCat = CHART_CATALOG.find(c => c.chart_type === activeType)?.category;
    return activeCat ? [activeCat] : [GROUPED[0]?.id];
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem("chart_favorites") || "[]"); } catch { return []; }
  });
  const [hoveredId, setHoveredId] = useState(null);
  const activeItemRef = useRef(null);
  const scrollRef = useRef(null);

  // Auto-scroll to the active item when gallery first opens
  useEffect(() => {
    if (!isCollapsed && activeItemRef.current && scrollRef.current) {
      setTimeout(() => {
        activeItemRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }, 150);
    }
  }, [isCollapsed]);

  const toggleFav = (e, id) => {
    e.stopPropagation();
    const next = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("chart_favorites", JSON.stringify(next));
  };

  const toggleCat = (catId) => {
    setOpenCats(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const handleSelect = (chart) => {
    onConfigChange(sanitizeConfigForType(chart.chart_type, config));
  };

  // Filtered view (search overrides categories)
  const filteredGroups = useMemo(() => {
    if (!search) return GROUPED;
    const q = search.toLowerCase();
    return GROUPED.map(g => ({
      ...g,
      items: g.items.filter(c =>
        c.label.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.bestFor.toLowerCase().includes(q)
      ),
    })).filter(g => g.items.length > 0);
  }, [search]);

  const favItems = favorites.map(id => PRESET_MAP[id]).filter(Boolean);

  // ── Render a single chart item ──────────────────────────────────────────
  const renderItem = (chart) => {
    const isActive = activeType === chart.chart_type;
    const isFav = favorites.includes(chart.id);
    const isHovered = hoveredId === chart.id;

    if (isCollapsed) {
      return (
        <div key={chart.id} className="relative flex justify-center px-2">
          <button
            onClick={() => handleSelect(chart)}
            onMouseEnter={() => setHoveredId(chart.id)}
            onMouseLeave={() => setHoveredId(null)}
            title={chart.label}
            className={[
              "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 relative shrink-0",
              isActive
                ? "shadow-lg ring-2 ring-accent/60 scale-105"
                : "hover:scale-105 hover:bg-white/8",
            ].join(" ")}
            style={{
              background: isActive ? `${chart.color}22` : "transparent",
              border: isActive ? `1.5px solid ${chart.color}55` : "1.5px solid transparent",
            }}
          >
            <div className="w-7 h-7">{getMini(chart.chart_type, isActive ? chart.color : `${chart.color}88`)}</div>
            {isActive && (
              <span className="absolute -right-1 -top-1 w-3 h-3 rounded-full bg-accent flex items-center justify-center shadow-md shadow-accent/40">
                <Check size={7} strokeWidth={3.5} className="text-white" />
              </span>
            )}
          </button>

          {/* Right-side tooltip for collapsed mode */}
          {isHovered && (
            <div
              className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-[200] pointer-events-none"
              style={{ minWidth: 180 }}
            >
              <div
                className="rounded-xl px-3 py-2.5 shadow-2xl border"
                style={{
                  background: "var(--color-bg-overlay)",
                  borderColor: `${chart.color}30`,
                  backdropFilter: "blur(20px)",
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: chart.color }} />
                  <span className="text-[11px] font-black text-text-primary">{chart.label}</span>
                </div>
                <p className="text-[10px] text-text-tertiary leading-relaxed">{chart.desc}</p>
                {/* Arrow */}
                <div
                  className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0"
                  style={{
                    borderTop: "5px solid transparent",
                    borderBottom: "5px solid transparent",
                    borderRight: `5px solid ${chart.color}30`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    // Expanded item
    return (
      <div
        key={chart.id}
        ref={isActive ? activeItemRef : null}
        onClick={() => handleSelect(chart)}
        onMouseEnter={() => setHoveredId(chart.id)}
        onMouseLeave={() => setHoveredId(null)}
        className={[
          "group relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl cursor-pointer transition-all duration-150 select-none",
          isActive
            ? "shadow-sm"
            : "hover:bg-white/[0.04]",
        ].join(" ")}
        style={isActive ? {
          background: `${chart.color}14`,
          border: `1px solid ${chart.color}35`,
        } : { border: "1px solid transparent" }}
      >
        {/* Active left bar */}
        {isActive && (
          <div
            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
            style={{ background: chart.color, boxShadow: `0 0 8px ${chart.color}80` }}
          />
        )}

        {/* Mini preview icon */}
        <div
          className={[
            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200",
            isActive ? "scale-105" : "group-hover:scale-[1.03]",
          ].join(" ")}
          style={{
            background: isActive ? `${chart.color}22` : "var(--color-bg-muted)",
            border: `1px solid ${isActive ? `${chart.color}40` : "rgba(255,255,255,0.04)"}`,
          }}
        >
          <div className="w-7 h-7">{getMini(chart.chart_type, chart.color)}</div>
        </div>

        {/* Label + desc */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={[
              "text-[11.5px] font-semibold truncate transition-colors",
              isActive ? "text-white" : "text-text-secondary group-hover:text-text-primary",
            ].join(" ")}>
              {chart.label}
            </span>
            {isActive && <Check size={10} strokeWidth={3} className="text-accent shrink-0" />}
          </div>
          <p className="text-[10px] text-text-quaternary truncate mt-0.5 leading-tight">
            {chart.desc}
          </p>
        </div>

        {/* Fav star */}
        <button
          onClick={(e) => toggleFav(e, chart.id)}
          className={[
            "p-1 rounded-lg transition-all shrink-0",
            isFav
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-60 hover:!opacity-100",
            "hover:bg-amber-400/10",
          ].join(" ")}
        >
          <Star
            size={10}
            fill={isFav ? "#f59e0b" : "none"}
            stroke={isFav ? "#f59e0b" : "currentColor"}
            className={isFav ? "text-amber-400" : "text-text-quaternary"}
          />
        </button>
      </div>
    );
  };

  // ── Collapsed layout ────────────────────────────────────────────────────
  if (isCollapsed) {
    return (
      <div className="relative h-full" style={{ background: "var(--color-bg-surface)" }}>
        {/* Toggle button */}
        <button
          onClick={onToggle}
          className="mx-auto mt-4 mb-2 w-9 h-9 rounded-xl bg-accent/10 hover:bg-accent hover:text-white flex items-center justify-center text-accent transition-all duration-200 shadow-sm block"
          title="Expand Chart Gallery"
          style={{ display: 'flex', marginLeft: 'auto', marginRight: 'auto' }}
        >
          <ChevronRight size={15} strokeWidth={2.5} />
        </button>

        <div className="h-px bg-white/5 mx-3" />

        {/* Scrollable item list — absolutely fills remaining height */}
        <div
          className="absolute inset-x-0 bottom-0 overflow-y-auto overflow-x-visible custom-scrollbar flex flex-col gap-1.5 py-1"
          style={{ top: 60, scrollbarWidth: "thin" }}
        >
          {CHART_CATALOG.map(renderItem)}
        </div>
      </div>
    );
  }

  // ── Expanded layout ─────────────────────────────────────────────────────
  const activeEntry = PRESET_MAP[activeType];

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "var(--color-bg-surface)" }}>
      {/* Header */}
      <div className="px-3 pt-4 pb-3 shrink-0 border-b border-white/5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(99,102,241,0.6)] animate-pulse" />
            <span className="text-[10px] font-black text-text-secondary uppercase tracking-[0.18em]">Chart Types</span>
          </div>
          <button
            onClick={onToggle}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-accent hover:text-white flex items-center justify-center text-text-quaternary transition-all duration-200"
            title="Collapse"
          >
            <ChevronLeft size={13} strokeWidth={2.5} />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-quaternary pointer-events-none" />
          <input
            className="w-full pl-7 pr-3 py-2 rounded-lg border border-white/[0.06] bg-white/[0.03] text-[11px] text-text-primary placeholder-text-quaternary outline-none focus:border-accent/40 focus:bg-accent/[0.04] transition-all duration-200"
            placeholder="Search chart types…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar px-2 py-2 space-y-0.5">

        {/* Favorites */}
        {favItems.length > 0 && !search && (
          <div className="mb-2">
            <div className="flex items-center gap-1.5 px-2 py-1.5 mb-1">
              <Star size={9} fill="#f59e0b" className="text-amber-400" />
              <span className="text-[9px] font-black text-amber-400/80 uppercase tracking-[0.14em]">Pinned</span>
            </div>
            <div className="space-y-0.5">
              {favItems.map(renderItem)}
            </div>
            <div className="h-px bg-white/5 mx-2 my-2" />
          </div>
        )}

        {/* Category groups */}
        {filteredGroups.map(group => {
          const CatIcon = CAT_ICON_MAP[group.icon] || BarChart3;
          const isOpen = search || openCats.includes(group.id);
          const hasActive = group.items.some(c => c.chart_type === activeType);

          return (
            <div key={group.id}>
              {/* Category header */}
              <button
                onClick={() => !search && toggleCat(group.id)}
                className={[
                  "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150 text-left",
                  hasActive ? "text-accent" : "text-text-quaternary hover:text-text-secondary",
                  !search && "hover:bg-white/[0.03]",
                ].join(" ")}
              >
                <CatIcon size={10} className="shrink-0" />
                <span className="flex-1 text-[9.5px] font-black uppercase tracking-[0.14em]">{group.label}</span>
                <span className="text-[9px] font-medium opacity-40">{group.items.length}</span>
                {!search && (
                  <ChevronRight
                    size={10}
                    className={["transition-transform duration-200", isOpen && "rotate-90"].join(" ")}
                  />
                )}
              </button>

              {/* Items (collapsible) */}
              <div
                className={[
                  "overflow-hidden transition-all duration-300",
                  isOpen ? "max-h-[999px] opacity-100" : "max-h-0 opacity-0",
                ].join(" ")}
              >
                <div className="py-0.5 space-y-0.5">
                  {group.items.map(renderItem)}
                </div>
              </div>
            </div>
          );
        })}

        {filteredGroups.length === 0 && (
          <div className="flex flex-col items-center py-10 gap-2 text-text-quaternary">
            <Search size={20} strokeWidth={1.5} />
            <p className="text-[11px] font-medium">No charts match "{search}"</p>
          </div>
        )}
      </div>

      {/* Active chart info footer */}
      {activeEntry && !search && (
        <div
          className="shrink-0 px-3 py-2.5 border-t border-white/5"
          style={{ background: `${activeEntry.color}08` }}
        >
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: `${activeEntry.color}20`, border: `1px solid ${activeEntry.color}35` }}>
              <div className="w-5 h-5">{getMini(activeEntry.chart_type, activeEntry.color)}</div>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-text-primary truncate">{activeEntry.label}</p>
              <p className="text-[9px] text-text-quaternary leading-snug mt-0.5 line-clamp-2">{activeEntry.bestFor}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
