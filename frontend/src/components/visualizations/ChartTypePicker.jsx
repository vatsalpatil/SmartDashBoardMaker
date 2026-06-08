import { useState, useMemo } from 'react';
import { Search, Star, Check, ChevronRight } from 'lucide-react';
import {
  BarChart3, LineChart, PieChart, TrendingUp, Table2,
  ScatterChart, Layers, Activity, Globe, Zap,
} from 'lucide-react';
import { CHART_CATALOG, CHART_CATEGORIES, PRESET_MAP, sanitizeConfigForType } from '../../lib/chartPresets';

const CAT_ICON_MAP = { BarChart3, LineChart, TrendingUp, PieChart, ScatterChart, Layers, Activity, Table2, Globe, Zap };

const GROUPED = (() => {
  const g = {};
  CHART_CATEGORIES.forEach(cat => { g[cat.id] = { ...cat, items: [] }; });
  CHART_CATALOG.forEach(c => { if (g[c.category]) g[c.category].items.push(c); });
  return CHART_CATEGORIES.map(cat => g[cat.id]).filter(g => g.items.length > 0);
})();

export default function ChartTypePicker({ config, onConfigChange }) {
  const activeType = config?.chart_type || 'bar';
  const [search, setSearch] = useState('');
  const [openCats, setOpenCats] = useState(() => {
    const cat = CHART_CATALOG.find(c => c.chart_type === activeType)?.category;
    return cat ? [cat] : [GROUPED[0]?.id];
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('chart_favorites') || '[]'); } catch { return []; }
  });

  const toggleFav = (e, id) => {
    e.stopPropagation();
    const next = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem('chart_favorites', JSON.stringify(next));
  };

  const toggleCat = (catId) => {
    setOpenCats(prev => prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]);
  };

  const handleSelect = (chart) => {
    onConfigChange(sanitizeConfigForType(chart.chart_type, config));
  };

  const filteredGroups = useMemo(() => {
    if (!search) return GROUPED;
    const q = search.toLowerCase();
    return GROUPED.map(g => ({
      ...g,
      items: g.items.filter(c =>
        c.label.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q)
      ),
    })).filter(g => g.items.length > 0);
  }, [search]);

  const favItems = favorites.map(id => PRESET_MAP[id]).filter(Boolean);

  const renderItem = (chart) => {
    const isActive = activeType === chart.chart_type;
    const isFav = favorites.includes(chart.id);
    return (
      <button
        key={chart.id}
        onClick={() => handleSelect(chart)}
        className={[
          'group w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all duration-150',
          isActive
            ? 'bg-accent/10 border border-accent/25'
            : 'border border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]',
        ].join(' ')}
      >
        {/* Color dot */}
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: chart.color }} />

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className={[
              'text-[11.5px] font-semibold truncate',
              isActive ? 'text-accent' : 'text-text-secondary group-hover:text-text-primary',
            ].join(' ')}>
              {chart.label}
            </span>
            {isActive && <Check size={10} strokeWidth={3} className="text-accent shrink-0" />}
          </div>
          <p className="text-[9.5px] text-text-quaternary truncate leading-tight">{chart.desc}</p>
        </div>

        {/* Star */}
        <button
          onClick={(e) => toggleFav(e, chart.id)}
          className={[
            'p-0.5 rounded transition-opacity',
            isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-50 hover:!opacity-100',
          ].join(' ')}
        >
          <Star size={10} fill={isFav ? '#f59e0b' : 'none'} stroke={isFav ? '#f59e0b' : 'currentColor'}
            className={isFav ? 'text-amber-400' : 'text-text-quaternary'} />
        </button>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Search */}
      <div className="relative">
        <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-quaternary pointer-events-none" />
        <input
          className="w-full pl-7 pr-3 py-2 rounded-lg border border-white/[0.06] bg-white/[0.03] text-[11px] text-text-primary placeholder-text-quaternary outline-none focus:border-accent/40 transition-all"
          placeholder="Search chart types…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Favorites */}
      {favItems.length > 0 && !search && (
        <div>
          <div className="flex items-center gap-1.5 px-1 mb-1">
            <Star size={9} fill="#f59e0b" className="text-amber-400" />
            <span className="text-[9px] font-black text-amber-400/80 uppercase tracking-widest">Pinned</span>
          </div>
          <div className="flex flex-col gap-0.5">{favItems.map(renderItem)}</div>
          <div className="h-px bg-white/5 my-2" />
        </div>
      )}

      {/* Categories */}
      <div className="flex flex-col gap-0.5 max-h-[360px] overflow-y-auto custom-scrollbar">
        {filteredGroups.map(group => {
          const CatIcon = CAT_ICON_MAP[group.icon] || BarChart3;
          const isOpen = search || openCats.includes(group.id);
          const hasActive = group.items.some(c => c.chart_type === activeType);

          return (
            <div key={group.id}>
              <button
                onClick={() => !search && toggleCat(group.id)}
                className={[
                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all text-left',
                  hasActive ? 'text-accent' : 'text-text-quaternary hover:text-text-secondary',
                  !search && 'hover:bg-white/[0.03]',
                ].join(' ')}
              >
                <CatIcon size={10} className="shrink-0" />
                <span className="flex-1 text-[9.5px] font-black uppercase tracking-[0.13em]">{group.label}</span>
                <span className="text-[9px] opacity-40 font-medium">{group.items.length}</span>
                {!search && (
                  <ChevronRight size={10} className={['transition-transform duration-200', isOpen && 'rotate-90'].join(' ')} />
                )}
              </button>

              <div className={['overflow-hidden transition-all duration-250', isOpen ? 'max-h-[999px]' : 'max-h-0'].join(' ')}>
                <div className="flex flex-col gap-0.5 pb-1">
                  {group.items.map(renderItem)}
                </div>
              </div>
            </div>
          );
        })}

        {filteredGroups.length === 0 && (
          <p className="text-[11px] text-text-quaternary text-center py-6">No charts match "{search}"</p>
        )}
      </div>
    </div>
  );
}
