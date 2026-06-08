/**
 * Chart Catalog — one entry per unique chart type.
 * Visual variations (stacking, orientation, etc.) are controlled in Settings.
 */

export const CHART_CATEGORIES = [
  { id: 'comparison', label: 'Comparison',      icon: 'BarChart3'   },
  { id: 'trend',      label: 'Trend & Time',    icon: 'TrendingUp'  },
  { id: 'composition',label: 'Composition',     icon: 'PieChart'    },
  { id: 'distribution',label:'Distribution',    icon: 'Activity'    },
  { id: 'financial',  label: 'Financial',        icon: 'LineChart'   },
  { id: 'geo',        label: 'Geographic',       icon: 'Globe'       },
  { id: 'table',      label: 'Tables & KPIs',    icon: 'Table2'      },
];

export const CHART_CATALOG = [
  // ── Comparison ──────────────────────────────────────────────────────────
  {
    id: 'bar',
    label: 'Bar Chart',
    icon: 'BarChart3',
    color: '#6366f1',
    category: 'comparison',
    desc: 'Compare values across categories',
    bestFor: 'Rankings & category comparisons. Supports vertical, horizontal, stacked & 100%.',
    chart_type: 'bar',
  },
  {
    id: 'composed',
    label: 'Combo Chart',
    icon: 'Layers',
    color: '#0ea5e9',
    category: 'comparison',
    desc: 'Mix bar, line, and area in one chart',
    bestFor: 'Comparing metrics with different scales or types on the same axis.',
    chart_type: 'composed',
  },

  // ── Trend & Time ────────────────────────────────────────────────────────
  {
    id: 'line',
    label: 'Line Chart',
    icon: 'LineChart',
    color: '#8b5cf6',
    category: 'trend',
    desc: 'Show trends over a continuous axis',
    bestFor: 'Time series & trends. Supports smooth, step, dotted & multi-series.',
    chart_type: 'line',
  },
  {
    id: 'area',
    label: 'Area Chart',
    icon: 'TrendingUp',
    color: '#06b6d4',
    category: 'trend',
    desc: 'Line with filled area — emphasise magnitude',
    bestFor: 'Volume over time. Supports stacked & 100% normalised.',
    chart_type: 'area',
  },

  // ── Composition ─────────────────────────────────────────────────────────
  {
    id: 'pie',
    label: 'Pie Chart',
    icon: 'PieChart',
    color: '#ec4899',
    category: 'composition',
    desc: 'Proportional slices of a whole',
    bestFor: 'Part-to-whole ratios with up to 6–7 segments.',
    chart_type: 'pie',
  },
  {
    id: 'donut',
    label: 'Donut Chart',
    icon: 'PieChart',
    color: '#f43f5e',
    category: 'composition',
    desc: 'Pie with a hollow centre for a KPI label',
    bestFor: 'Part-to-whole with a centred total or label.',
    chart_type: 'donut',
  },
  {
    id: 'rose',
    label: 'Rose Chart',
    icon: 'PieChart',
    color: '#fb7185',
    category: 'composition',
    desc: 'Pie rotated 90° — polar bar style',
    bestFor: 'Cyclical or directional data, beautiful dashboards.',
    chart_type: 'rose',
  },
  {
    id: 'nested_donut',
    label: 'Nested Donut',
    icon: 'Layers',
    color: '#c026d3',
    category: 'composition',
    desc: 'Concentric rings — one per metric',
    bestFor: 'Multiple part-to-whole metrics side by side.',
    chart_type: 'nested_donut',
  },
  {
    id: 'treemap',
    label: 'Treemap',
    icon: 'Layers',
    color: '#b45309',
    category: 'composition',
    desc: 'Hierarchical data as nested rectangles',
    bestFor: 'Part-to-whole with hierarchy & relative size.',
    chart_type: 'treemap',
  },
  {
    id: 'funnel',
    label: 'Funnel',
    icon: 'Layers',
    color: '#7c3aed',
    category: 'composition',
    desc: 'Progressive reduction across stages',
    bestFor: 'Sales funnel, conversion rates & pipelines.',
    chart_type: 'funnel',
  },

  // ── Distribution ────────────────────────────────────────────────────────
  {
    id: 'radar',
    label: 'Radar / Spider',
    icon: 'Activity',
    color: '#22c55e',
    category: 'distribution',
    desc: 'Multi-variable comparison in a web layout',
    bestFor: 'Performance across multiple dimensions at once.',
    chart_type: 'radar',
  },
  {
    id: 'radial_bar',
    label: 'Radial Bar',
    icon: 'Activity',
    color: '#14b8a6',
    category: 'distribution',
    desc: 'Arcing bars arranged in a circular layout',
    bestFor: 'Progress or ranking with a circular visual pop.',
    chart_type: 'radial_bar',
  },

  // ── Financial ───────────────────────────────────────────────────────────
  {
    id: 'candlestick',
    label: 'Candlestick',
    icon: 'LineChart',
    color: '#10b981',
    category: 'financial',
    desc: 'Open, high, low, close per period',
    bestFor: 'Stock price movements & OHLC financial data.',
    chart_type: 'candlestick',
  },

  // ── Geographic ──────────────────────────────────────────────────────────
  {
    id: 'world_map',
    label: 'World Map',
    icon: 'Globe',
    color: '#0ea5e9',
    category: 'geo',
    desc: 'Choropleth or bubble map by country',
    bestFor: 'Country-level KPIs & geographic distributions.',
    chart_type: 'world_map',
  },

  // ── Tables & KPIs ───────────────────────────────────────────────────────
  {
    id: 'kpi',
    label: 'KPI Card',
    icon: 'Zap',
    color: '#64748b',
    category: 'table',
    desc: 'Bold single-number headline metric',
    bestFor: 'Revenue, users, churn, NPS — at-a-glance KPIs.',
    chart_type: 'kpi',
  },
  {
    id: 'table',
    label: 'Data Table',
    icon: 'Table2',
    color: '#475569',
    category: 'table',
    desc: 'Tabular view with totals row',
    bestFor: 'Full detail view, audit & export-ready data.',
    chart_type: 'table',
    view_mode: 'table',
  },
  {
    id: 'pivot_table',
    label: 'Pivot Table',
    icon: 'Table2',
    color: '#334155',
    category: 'table',
    desc: 'Cross-tabulation matrix',
    bestFor: 'Multi-dimensional aggregation & cross-analysis.',
    chart_type: 'pivot_table',
    view_mode: 'table',
  },
];

/** Map by id for O(1) lookup */
export const PRESET_MAP = Object.fromEntries(CHART_CATALOG.map((c) => [c.id, c]));

/**
 * Sanitize a config object when switching to a new chart type.
 * Clears incompatible settings so the new chart renders correctly.
 */
export function sanitizeConfigForType(newType, oldConfig) {
  const patch = {
    chart_type: newType,
    view_mode: newType === 'table' || newType === 'pivot_table' ? 'table' : 'chart',
  };

  // Types that only make sense with a single Y metric
  const SINGLE_Y = ['kpi', 'pie', 'donut', 'rose', 'treemap', 'world_map', 'funnel', 'radial_bar'];
  if (SINGLE_Y.includes(newType)) {
    const yf = oldConfig.y_fields?.length ? oldConfig.y_fields : (oldConfig.y_field ? [oldConfig.y_field] : []);
    patch.y_fields = yf.slice(0, 1);
    patch.y_field  = yf[0] || '';
  }

  // KPI has no X axis
  if (newType === 'kpi') {
    patch.x_fields = [];
    patch.x_field  = '';
  }

  // Stacking only valid for bar / area
  const STACKING_TYPES = ['bar', 'area'];
  if (!STACKING_TYPES.includes(newType) && oldConfig.stacking && oldConfig.stacking !== 'none') {
    patch.stacking = 'none';
  }

  // Candlestick: clear y_fields so the user maps Open/High/Low/Close fresh
  if (newType === 'candlestick') {
    patch.y_fields = [];
    patch.y_field  = '';
    patch.candle_open  = '';
    patch.candle_high  = '';
    patch.candle_low   = '';
    patch.candle_close = '';
  }

  // Nested donut: multiple y rings — keep all y, clear stacking
  if (newType === 'nested_donut') {
    patch.stacking = 'none';
  }

  return { ...oldConfig, ...patch };
}

/** Get the catalog entry for a given chart_type */
export function getPresetForType(chartType) {
  return CHART_CATALOG.find((c) => c.chart_type === chartType) || CHART_CATALOG[0];
}

export const COLOR_PALETTES = {
  default: {
    label: 'Default',
    colors: ['#4f46e5', '#f59e0b', '#06b6d4', '#ec4899', '#22c55e', '#8b5cf6', '#f97316', '#14b8a6', '#ef4444', '#3b82f6', '#a855f7', '#84cc16'],
  },
  vibrant: {
    label: 'Vibrant',
    colors: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF', '#7CB342', '#E91E63', '#00BCD4'],
  },
  pastel: {
    label: 'Pastel',
    colors: ['#a5b4fc', '#c4b5fd', '#f9a8d4', '#fcd34d', '#6ee7b7', '#67e8f9', '#fdba74', '#d8b4fe', '#5eead4', '#fca5a5'],
  },
  monochrome: {
    label: 'Monochrome',
    colors: ['#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'],
  },
  warm: {
    label: 'Warm',
    colors: ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#e11d48', '#dc2626'],
  },
  cool: {
    label: 'Cool',
    colors: ['#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#22d3ee', '#38bdf8'],
  },
  nature: {
    label: 'Nature',
    colors: ['#16a34a', '#15803d', '#166534', '#4ade80', '#86efac', '#bbf7d0', '#65a30d', '#a3e635'],
  },
  sunset: {
    label: 'Sunset',
    colors: ['#7c3aed', '#9333ea', '#c026d3', '#db2777', '#e11d48', '#f97316', '#f59e0b', '#fbbf24'],
  },
};
