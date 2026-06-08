import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Plus,
  Search,
  Trash2,
  Edit2,
  Table2,
  ExternalLink,
  Code2,
  TerminalSquare,
  Database,
  Loader2,
  Zap,
  PenLine,
  Eye,
  X,
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  ScatterChart,
  AreaChart,
  Layers,
  TrendingUp,
  Map,
  GitBranch,
  CandlestickChart,
  FileCode2,
} from "lucide-react";
import {
  listVisualizations,
  deleteVisualization,
  listSavedQueries,
  deleteSavedQuery,
  executeQuery,
  listDatasets,
  listDashboards,
  updateDashboard,
} from "../lib/api";
import { buildSQL } from "../lib/sqlBuilder";
import ChartPreview from "../components/visualizations/ChartPreview";
import { PageContainer, Button, EmptyState, Modal } from "../components/ui";
import { useToast } from "../components/ui/Toast";
import { useConfirm } from "../components/ui/ConfirmDialog";

// ── Chart type → icon mapping ───────────────────────────────────────────────
const CHART_ICONS = {
  bar: BarChart3,
  horizontal_bar: BarChart3,
  stacked_bar: Layers,
  stacked_percent_bar: Layers,
  line: LineChart,
  area: AreaChart,
  stacked_area: AreaChart,
  percent_area: AreaChart,
  composed: GitBranch,
  pie: PieChart,
  donut: PieChart,
  rose: PieChart,
  nested_donut: PieChart,
  scatter: ScatterChart,
  bubble: ScatterChart,
  radar: Activity,
  radial_bar: Activity,
  kpi: TrendingUp,
  table: Table2,
  pivot_table: Table2,
  funnel: TrendingUp,
  waterfall: BarChart3,
  histogram: BarChart3,
  treemap: Layers,
  candlestick: CandlestickChart,
  world_map: Map,
};

function getChartIcon(chartType) {
  return CHART_ICONS[chartType] || BarChart3;
}

// Returns the URL to open the query behind a widget
function getQueryUrl(w) {
  const cfg = w.config || {};
  if (cfg.source_query_id) {
    // Saved query — open in SQL editor loaded with that query
    return `/query?edit=${cfg.source_query_id}`;
  }
  if (cfg.custom_sql) {
    // Raw SQL — pre-fill the editor
    return `/query?sql=${encodeURIComponent(cfg.custom_sql)}&dataset=${w.dataset_id || ""}`;
  }
  // Visual builder only — open in visualization builder
  return `/visualize?edit=${w.id}`;
}

// ── Fullscreen preview modal ─────────────────────────────────────────────────
function PreviewModal({ viz, datasetMap, onClose }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load data once on mount
  useEffect(() => {
    if (!viz) return;
    let mounted = true;
    const load = async () => {
      try {
        const cfg = {
          ...viz.config,
          chart_type: viz.chart_type || viz.config?.chart_type,
        };
        const isQueryBased =
          cfg.source_type === "query" ||
          cfg.source_query_id ||
          (!cfg.source_type && cfg.custom_sql?.includes("AS q"));

        let sql = cfg.custom_sql;
        if (!isQueryBased && viz.dataset_id) {
          const tableName = `dataset_${viz.dataset_id.replace(/-/g, "_")}`;
          sql = buildSQL(cfg, { table_name: tableName }, null) || cfg.custom_sql;
        }
        if (sql) {
          const result = await executeQuery(sql, viz.dataset_id, 1, cfg.limit || 200);
          if (mounted) setData(result.rows || []);
        }
      } catch (err) {
        if (mounted) setError(err?.response?.data?.detail || err?.message || "Failed to load data");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [viz]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ChartIcon = getChartIcon(viz?.chart_type);

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 shrink-0 bg-[#07070f]/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-accent-muted flex items-center justify-center shrink-0">
            <ChartIcon size={16} className="text-accent" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-text-primary truncate">{viz.name}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold text-text-quaternary uppercase tracking-widest px-2 py-0.5 rounded bg-bg-muted border border-border-muted">
                {viz.chart_type?.replace(/_/g, " ")}
              </span>
              {datasetMap[viz.dataset_id] && (
                <span className="text-[11px] text-text-tertiary flex items-center gap-1">
                  <Database size={10} className="text-emerald-500" />
                  {datasetMap[viz.dataset_id]}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-text-quaternary hover:text-text-primary hover:bg-bg-muted transition-all border border-border-muted"
        >
          <X size={16} />
        </button>
      </div>

      {/* Chart area */}
      <div className="flex-1 min-h-0 p-6">
        <div className="w-full h-full rounded-2xl border border-border-default bg-bg-raised overflow-hidden">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-text-quaternary">
              <Loader2 size={28} className="animate-spin text-accent/60" />
              <span className="text-[12px] font-medium">Loading chart data…</span>
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-text-quaternary">
              <Activity size={28} className="opacity-30" />
              <span className="text-[12px] font-medium text-rose/80">{error}</span>
            </div>
          ) : data.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-text-quaternary">
              <Activity size={28} className="opacity-30" />
              <span className="text-[12px] font-medium">No data available</span>
            </div>
          ) : (
            <ChartPreview
              data={data}
              config={{ ...viz.config, chart_type: viz.chart_type || viz.config?.chart_type, title: viz.name }}
              isBuilder={false}
              hideHeader
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────
export default function WidgetsPage() {
  const [activeTab, setActiveTab] = useState("widgets");
  const [widgets, setWidgets] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [datasetMap, setDatasetMap] = useState({});
  const [previewViz, setPreviewViz] = useState(null);
  // Add-to-dashboard
  const [addToDashTarget, setAddToDashTarget] = useState(null);
  const [dashboards, setDashboards] = useState([]);
  const [addingToDash, setAddingToDash] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vizData, queryData, dsData] = await Promise.all([
        listVisualizations(),
        listSavedQueries(),
        listDatasets(),
      ]);
      setWidgets(vizData.visualizations || []);
      setQueries(queryData.queries || []);
      const map = {};
      (dsData.datasets || []).forEach((d) => { map[d.id] = d.name; });
      setDatasetMap(map);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const openAddToDash = async (vizId, vizName) => {
    try {
      const data = await listDashboards();
      setDashboards(data.dashboards || []);
      setAddToDashTarget({ vizId, vizName });
    } catch {
      toast.error("Failed to load dashboards");
    }
  };

  const handleAddToDashboard = async (dashId) => {
    if (!addToDashTarget) return;
    setAddingToDash(true);
    try {
      const dash = dashboards.find((d) => d.id === dashId);
      const newWidgets = [
        ...(dash.widgets || []),
        { id: crypto.randomUUID(), viz_id: addToDashTarget.vizId, tabId: dash.tabs?.[0]?.id || "default", layout: {} },
      ];
      await updateDashboard(dashId, { widgets: newWidgets });
      toast.success(`Added to "${dash.name}"!`);
      setAddToDashTarget(null);
    } catch {
      toast.error("Failed to add to dashboard");
    } finally {
      setAddingToDash(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDeleteWidget = async (id, name) => {
    const ok = await confirm({
      title: "Delete Widget?",
      message: `Are you sure you want to delete "${name}"?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await deleteVisualization(id);
      setWidgets((prev) => prev.filter((w) => w.id !== id));
      toast.success("Widget deleted");
    } catch {
      toast.error("Failed to delete widget");
    }
  };

  const handleDeleteQuery = async (id, name) => {
    const ok = await confirm({
      title: "Delete Query?",
      message: `Are you sure you want to delete "${name}"?`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await deleteSavedQuery(id);
      setQueries((prev) => prev.filter((q) => q.id !== id));
      toast.success("Query deleted");
    } catch {
      toast.error("Failed to delete query");
    }
  };

  const filteredWidgets = widgets.filter((w) =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredQueries = queries.filter((q) =>
    q.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PageContainer wide>
      <div className="flex flex-col gap-6 animate-fade-in w-full pb-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-4">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-violet-muted flex items-center justify-center shrink-0 shadow-lg shadow-violet/10">
              <LayoutGrid size={28} className="text-violet" />
            </div>
            <div>
              <h1 className="text-[32px] font-black text-text-primary tracking-tight leading-tight">
                Library
              </h1>
              <p className="text-[15px] text-text-tertiary mt-1 font-medium italic">
                Manage your saved visualizations and queries
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group w-full sm:w-72">
              <Search
                size={16}
                style={{ left: "16px" }}
                className="absolute top-1/2 -translate-y-1/2 text-text-quaternary group-focus-within:text-accent transition-colors"
                strokeWidth={2}
              />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: "48px" }}
                className="w-full pr-4 py-3 bg-bg-raised border border-border-default rounded-2xl text-[14px] text-text-primary placeholder-text-quaternary outline-none focus:border-accent transition-all shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("widgets")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === "widgets"
                  ? "bg-bg-muted text-text-primary shadow-sm shadow-black/20"
                  : "text-text-tertiary hover:text-text-primary hover:bg-bg-muted/50"
              }`}
            >
              Visual Widgets{" "}
              <span className={`ml-2 px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === "widgets" ? "bg-accent/20 text-accent font-black" : "bg-bg-muted text-text-quaternary"}`}>
                {widgets.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("queries")}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === "queries"
                  ? "bg-bg-muted text-text-primary shadow-sm shadow-black/20"
                  : "text-text-tertiary hover:text-text-primary hover:bg-bg-muted/50"
              }`}
            >
              Saved Queries{" "}
              <span className={`ml-2 px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === "queries" ? "bg-violet/20 text-violet font-black" : "bg-bg-muted text-text-quaternary"}`}>
                {queries.length}
              </span>
            </button>
          </div>
          <Button
            onClick={() => activeTab === "widgets" ? navigate("/visualize") : navigate("/query")}
            variant="primary"
            icon={<Plus size={18} />}
            className="h-[40px] px-6 text-[14px] font-bold"
          >
            New {activeTab === "widgets" ? "Widget" : "Query"}
          </Button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-[56px] rounded-xl bg-bg-surface border border-border-muted animate-pulse"
                style={{ opacity: 1 - i * 0.15 }}
              />
            ))}
          </div>
        ) : activeTab === "widgets" ? (
          filteredWidgets.length === 0 ? (
            <div className="bg-bg-raised rounded-[40px] border border-border-muted p-16">
              <EmptyState
                icon={LayoutGrid}
                title={searchQuery ? "No widgets found" : "No widgets yet"}
                description={
                  searchQuery
                    ? "Try adjusting your search terms"
                    : "Start by creating your first visualization from a dataset."
                }
                action={() => navigate("/visualize")}
                actionLabel="Create First Widget"
              />
            </div>
          ) : (
            <div className="flex flex-col rounded-2xl border border-border-default overflow-hidden bg-bg-surface">
              {/* List header */}
              <div className="grid items-center px-5 py-3 bg-bg-overlay border-b border-border-muted"
                style={{ gridTemplateColumns: "36px 1fr 160px 100px 280px" }}>
                <span />
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest pl-3">Name</span>
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">Dataset</span>
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">Created</span>
                <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest text-right">Actions</span>
              </div>

              {/* Rows */}
              {filteredWidgets.map((w, idx) => {
                const ChartIcon = getChartIcon(w.chart_type);
                return (
                  <div
                    key={w.id}
                    className={`grid items-center px-5 py-3.5 group transition-colors hover:bg-bg-muted/40 ${
                      idx < filteredWidgets.length - 1 ? "border-b border-border-muted/40" : ""
                    }`}
                    style={{ gridTemplateColumns: "36px 1fr 160px 100px 280px" }}
                  >
                    {/* Icon */}
                    <div className="w-8 h-8 rounded-lg bg-accent-muted flex items-center justify-center shrink-0">
                      <ChartIcon size={14} className="text-accent" />
                    </div>

                    {/* Name + type badge */}
                    <div className="flex items-center gap-2.5 min-w-0 pl-3">
                      <span className="font-semibold text-[13px] text-text-primary truncate">{w.name}</span>
                      <span className="shrink-0 px-1.5 py-0.5 rounded border border-border-muted text-[9px] font-bold text-text-quaternary uppercase tracking-wider">
                        {w.chart_type?.replace(/_/g, " ")}
                      </span>
                    </div>

                    {/* Dataset */}
                    <div className="flex items-center gap-1.5 min-w-0 pr-4">
                      <Database size={10} className="text-emerald-500 shrink-0" />
                      <span className="text-[11px] text-text-tertiary truncate font-medium">
                        {datasetMap[w.dataset_id] || w.dataset_id?.slice(0, 12) + "…"}
                      </span>
                    </div>

                    {/* Date */}
                    <span className="text-[11px] text-text-quaternary font-mono">
                      {new Date(w.created_at || Date.now()).toLocaleDateString()}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setPreviewViz(w)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent text-[11px] font-bold transition-all border border-accent/20 hover:border-accent/40"
                        title="Preview chart"
                      >
                        <Eye size={12} />
                        Preview
                      </button>
                      <button
                        onClick={() => navigate(getQueryUrl(w))}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-muted hover:bg-violet-muted text-text-tertiary hover:text-violet text-[11px] font-bold transition-all border border-border-muted hover:border-violet/30"
                        title={
                          w.config?.source_query_id
                            ? "Open saved query in SQL editor"
                            : w.config?.custom_sql
                            ? "Open SQL in editor"
                            : "Open in visualization builder"
                        }
                      >
                        <FileCode2 size={12} />
                        {w.config?.source_query_id || w.config?.custom_sql ? "SQL" : "Builder"}
                      </button>
                      <button
                        onClick={() => openAddToDash(w.id, w.name)}
                        className="w-7 h-7 rounded-lg bg-bg-muted hover:bg-bg-subtle text-text-tertiary hover:text-accent transition-all flex items-center justify-center border border-border-muted"
                        title="Add to Dashboard"
                      >
                        <LayoutGrid size={12} />
                      </button>
                      <button
                        onClick={() => navigate(`/visualize?edit=${w.id}`)}
                        className="w-7 h-7 rounded-lg bg-bg-muted hover:bg-bg-subtle text-text-tertiary hover:text-text-primary transition-all flex items-center justify-center border border-border-muted"
                        title="Edit visualization"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteWidget(w.id, w.name)}
                        className="w-7 h-7 rounded-lg bg-bg-muted hover:bg-rose/10 text-text-tertiary hover:text-rose transition-all flex items-center justify-center border border-border-muted"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : filteredQueries.length === 0 ? (
          <div className="bg-bg-raised rounded-[40px] border border-border-muted p-16">
            <EmptyState
              icon={Code2}
              title={searchQuery ? "No queries found" : "No saved queries yet"}
              description={
                searchQuery
                  ? "Try adjusting your search terms"
                  : "Save your custom SQL queries to reuse them later."
              }
              action={() => navigate("/query")}
              actionLabel="Write New Query"
            />
          </div>
        ) : (
          <div className="flex flex-col rounded-2xl border border-border-default overflow-hidden bg-bg-surface">
            {/* List header */}
            <div className="grid items-center px-5 py-3 bg-bg-overlay border-b border-border-muted"
              style={{ gridTemplateColumns: "36px 1fr 160px 100px 300px" }}>
              <span />
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest pl-3">Query Name</span>
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">Dataset</span>
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">Created</span>
              <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest text-right">Actions</span>
            </div>

            {filteredQueries.map((q, idx) => (
              <div
                key={q.id}
                className={`grid items-center px-5 py-3.5 group transition-colors hover:bg-bg-muted/40 ${
                  idx < filteredQueries.length - 1 ? "border-b border-border-muted/40" : ""
                }`}
                style={{ gridTemplateColumns: "36px 1fr 160px 100px 300px" }}
              >
                {/* Icon */}
                <div className="w-8 h-8 rounded-lg bg-violet-muted flex items-center justify-center shrink-0">
                  <TerminalSquare size={14} className="text-violet" />
                </div>

                {/* Name + SQL snippet */}
                <div className="flex flex-col min-w-0 pl-3">
                  <span className="font-semibold text-[13px] text-text-primary truncate">{q.name}</span>
                  <span className="text-[10px] text-text-quaternary font-mono truncate mt-0.5">
                    {(q.sql_text || "").replace(/\s+/g, " ").slice(0, 90)}{(q.sql_text || "").length > 90 ? "…" : ""}
                  </span>
                </div>

                {/* Dataset */}
                <div className="flex items-center gap-1.5 min-w-0 pr-4">
                  <Database size={10} className="text-emerald-500 shrink-0" />
                  <span className="text-[11px] text-text-tertiary truncate font-medium">
                    {datasetMap[q.dataset_id] || q.dataset_id?.slice(0, 12) + "…"}
                  </span>
                </div>

                {/* Date */}
                <span className="text-[11px] text-text-quaternary font-mono">
                  {new Date(q.created_at || Date.now()).toLocaleDateString()}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2 justify-end">
                  {/* Build — open in visualization builder to create a new viz */}
                  <button
                    onClick={() => navigate(`/visualize?source=query_${q.id}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent text-[11px] font-bold transition-all border border-accent/20 hover:border-accent/40"
                    title="Build Visualization from this query"
                  >
                    <Zap size={12} />
                    Build
                  </button>

                  {/* View — open in SQL editor to read/run */}
                  <button
                    onClick={() => navigate(`/query?edit=${q.id}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-muted hover:bg-bg-subtle text-text-tertiary hover:text-text-primary text-[11px] font-bold transition-all border border-border-muted"
                    title="View in SQL Editor"
                  >
                    <ExternalLink size={12} />
                    View
                  </button>

                  {/* Edit — opens in the SQL Query Builder (/custom) */}
                  <button
                    onClick={() => navigate(`/custom?query=${q.id}`)}
                    className="w-7 h-7 rounded-lg bg-bg-muted hover:bg-violet-muted text-text-tertiary hover:text-violet transition-all flex items-center justify-center border border-border-muted"
                    title="Edit in Query Builder"
                  >
                    <PenLine size={12} />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteQuery(q.id, q.name)}
                    className="w-7 h-7 rounded-lg bg-bg-muted hover:bg-rose/10 text-text-tertiary hover:text-rose transition-all flex items-center justify-center border border-border-muted"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen preview popup */}
      {previewViz && (
        <PreviewModal
          viz={previewViz}
          datasetMap={datasetMap}
          onClose={() => setPreviewViz(null)}
        />
      )}

      {/* Add to Dashboard Modal */}
      <Modal
        open={!!addToDashTarget}
        onClose={() => setAddToDashTarget(null)}
        title="Add to Dashboard"
      >
        {dashboards.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <LayoutGrid size={32} className="text-text-quaternary/40" />
            <p className="text-[13px] text-text-tertiary">No dashboards found.</p>
            <Button
              onClick={() => { setAddToDashTarget(null); navigate("/dashboard"); }}
              variant="primary"
              icon={<Plus size={14} />}
            >
              Create Dashboard
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
            <p className="text-[12px] text-text-tertiary mb-2">
              Select a dashboard to add <strong className="text-text-primary">"{addToDashTarget?.vizName}"</strong> to:
            </p>
            {dashboards.map((dash) => (
              <button
                key={dash.id}
                onClick={() => handleAddToDashboard(dash.id)}
                disabled={addingToDash}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-bg-base border border-border-muted hover:border-accent/40 hover:bg-bg-muted transition-all text-left group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-accent-muted flex items-center justify-center shrink-0">
                    <LayoutGrid size={14} className="text-accent" />
                  </div>
                  <span className="text-[13px] font-semibold text-text-primary truncate">{dash.name}</span>
                </div>
                <Plus size={14} className="text-text-quaternary group-hover:text-accent transition-colors shrink-0" />
              </button>
            ))}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
}
