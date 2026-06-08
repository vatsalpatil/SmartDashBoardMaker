import { useState, useEffect, useCallback, useRef, useMemo, memo } from "react";
import { createPortal } from "react-dom";
import { Responsive, WidthProvider } from "react-grid-layout/legacy";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { useNavigate } from "react-router-dom";
import DashboardChartPreview from "./DashboardChartPreview";
import {
  getVisualization,
  executeQuery,
  updateVisualization,
} from "../../lib/api";
import { buildSQL } from "../../lib/sqlBuilder";
import { Spinner, EmptyState } from "../ui";
import { LayoutDashboard, RefreshCw } from "lucide-react";

const ResponsiveGridLayout = WidthProvider(Responsive);

// Stable filter serialisation to avoid spurious re-fetches
const serializeFilters = (filters) => JSON.stringify(filters ?? []);

const WidgetWrapper = memo(function WidgetWrapper({
  vizId,
  filters = [],
  onRemove,
  isEditing,
  refreshSignal,
}) {
  const navigate = useNavigate();
  const [viz, setViz] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // ← fix: was missing, caused crash
  const [localConfig, setLocalConfig] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mountedRef = useRef(true);
  // Stable serialized filters — recomputed only when filters content changes
  const serializedFilters = useMemo(() => serializeFilters(filters), [filters]);
  const lastFiltersRef = useRef(serializedFilters);

  const handleConfigChange = useCallback(
    async (newConfig) => {
      setLocalConfig(newConfig);
      if (isEditing && viz) {
        try {
          await updateVisualization(viz.id, { config: newConfig });
        } catch (err) {
          console.error("Failed to save widget configuration", err);
        }
      }
    },
    [isEditing, viz],
  );

  // Load viz metadata once
  useEffect(() => {
    mountedRef.current = true;
    if (!vizId) return;
    const loadInit = async () => {
      try {
        const vizData = await getVisualization(vizId);
        if (!mountedRef.current) return;
        setViz(vizData);
        setLocalConfig({
          ...vizData.config,
          chart_type: vizData.chart_type || vizData.config?.chart_type,
        });
      } catch (err) {
        console.error("Failed to load widget:", err);
        if (mountedRef.current) {
          setLoading(false);
          setError("Widget not found");
        }
        if (onRemove) onRemove();
      }
    };
    loadInit();
    return () => {
      mountedRef.current = false;
    };
  }, [vizId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch widget data when viz/config/filters/refreshSignal change
  useEffect(() => {
    if (!viz || !localConfig) return;

    lastFiltersRef.current = serializedFilters;

    const fetchWidgetData = async () => {
      setLoading(true);
      setError(null);
      try {
        const configWithFilters = {
          ...localConfig,
          filters: [...(localConfig.filters || []), ...filters],
        };

        // Strict detection: only treat as query-based if explicitly flagged
        // Avoid matching stale custom_sql that coincidentally contains "AS q"
        const isQueryBased =
          localConfig.source_type === "query" ||
          !!localConfig.source_query_id;

        let sql = null;

        if (isQueryBased) {
          // For query-based vizs, custom_sql is already the complete query.
          // Calling buildSQL on it causes double-aggregation (SUM of SUMs).
          // Only apply global filters as a thin WHERE wrapper if needed.
          const activeFilters = configWithFilters.filters?.filter(
            (f) => f && f.column && f.value !== undefined && f.value !== ""
          ) || [];

          if (localConfig.custom_sql) {
            if (activeFilters.length > 0) {
              // Build WHERE conditions from global filters only
              const conditions = activeFilters.map((f) => {
                const col = `"${f.column}"`;
                const op = f.operator || f.op || "=";
                const val = f.value;
                if (op === "IN") {
                  const vals = Array.isArray(val)
                    ? val.map((v) => `'${String(v).replace(/'/g, "''")}'`).join(", ")
                    : `'${String(val).replace(/'/g, "''")}'`;
                  return vals ? `${col} IN (${vals})` : null;
                }
                if (typeof val === "string") return `${col} ${op} '${val.replace(/'/g, "''")}'`;
                return `${col} ${op} ${val}`;
              }).filter(Boolean);
              sql = `SELECT * FROM (${localConfig.custom_sql.trim().replace(/;$/, "")}) AS _filtered WHERE ${conditions.join(" AND ")}`;
            } else {
              sql = localConfig.custom_sql;
            }
          }
        } else {
          const tableName = `dataset_${viz.dataset_id.replace(/-/g, "_")}`;
          const builtSql = buildSQL(configWithFilters, { table_name: tableName }, null);
          // Only fall back to custom_sql if buildSQL truly produced nothing
          sql = builtSql || localConfig.custom_sql;
        }

        if (sql) {
          const result = await executeQuery(
            sql,
            viz.dataset_id,
            1,
            localConfig.limit || 200,
          );
          if (mountedRef.current) setData(result.rows || []);
        }
      } catch (err) {
        // Extract the most useful error message from axios or plain errors
        const msg =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load data";
        if (mountedRef.current) setError(msg);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    fetchWidgetData();
  }, [viz, localConfig, serializedFilters, refreshSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error && !data.length) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-bg-raised rounded-xl border border-rose/20 gap-2">
        <span className="text-rose text-[12px] font-medium">⚠ {error}</span>
        <button
          className="text-[11px] text-text-tertiary underline"
          onClick={() => {
            setError(null);
            setLoading(true);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading && data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-bg-raised rounded-xl border border-border-default">
        <Spinner />
      </div>
    );
  }

  const content = (
    <div
      className={[
        "bg-bg-raised flex flex-col group transition-all duration-300",
        isFullscreen
          ? "fixed inset-0 z-[2000] p-10 bg-[#020208]/98 backdrop-blur-3xl overflow-auto"
          : "h-full rounded-xl border border-border-default overflow-hidden shadow-xs hover:shadow-sm",
      ].join(" ")}
    >
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {viz && localConfig ? (
          <DashboardChartPreview
            data={data}
            config={{ ...localConfig, title: viz.name }}
            height="100%"
            onConfigChange={handleConfigChange}
            onEdit={
              isEditing ? () => navigate(`/visualize?edit=${vizId}`) : undefined
            }
            onRemove={isEditing && onRemove ? () => onRemove(vizId) : undefined}
            isEditing={isEditing}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          />
        ) : (
          <div className="text-text-quaternary text-center p-5 text-[12px] italic">
            Widget not found
          </div>
        )}
      </div>
      {loading && data.length > 0 && (
        <div className="absolute top-2 right-2 z-10">
          <RefreshCw size={12} className="text-accent animate-spin" />
        </div>
      )}
    </div>
  );

  if (isFullscreen) {
    return createPortal(content, document.body);
  }

  return content;
});

export default function DashboardGrid({
  widgets = [],
  layout = [],
  filters = [],
  onLayoutChange,
  onRemoveWidget,
  editing = false,
  refreshSignal = 0,
}) {
  if (!ResponsiveGridLayout) {
    return (
      <div className="p-6 text-rose bg-rose-muted border border-rose/20 rounded-xl text-[12px] font-semibold">
        Error Loading Dashboard Grid
      </div>
    );
  }

  // Stable unique grid keys
  const normalizedWidgets = widgets.map((w, idx) => ({
    ...w,
    gridKey: w.id || `${w.viz_id}_${idx}`,
  }));

  const safeLayout = Array.isArray(layout) ? layout : [];
  const layouts = {
    lg: normalizedWidgets.map((w, i) => {
      const existing = safeLayout.find((l) => l && l.i === w.gridKey);
      if (existing) return { ...existing, minW: 4, minH: 12 };
      return {
        i: w.gridKey,
        x: (i % 3) * 16,
        y: Math.floor(i / 3) * 23,
        w: 16,
        h: 23,
        minW: 4,
        minH: 12,
      };
    }),
  };

  return (
    <div className="min-h-[400px] animate-fade-in">
      {widgets.length === 0 ? (
        <EmptyState
          icon={LayoutDashboard}
          title="No widgets"
          description="Add visualizations from the widget library."
        />
      ) : (
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768 }}
          cols={{ lg: 48, md: 32, sm: 16 }}
          rowHeight={5}
          isDraggable={editing}
          isResizable={editing}
          draggableCancel=".nodrag, button, select, input, .recharts-wrapper"
          onLayoutChange={(newLayout) => onLayoutChange?.(newLayout)}
          compactType="vertical"
          margin={[6, 6]}
        >
          {normalizedWidgets.map((w) => (
            <div key={w.gridKey} className={editing ? "cursor-move" : ""}>
              <WidgetWrapper
                vizId={w.viz_id}
                filters={filters}
                onRemove={() => onRemoveWidget?.(w.gridKey)}
                isEditing={editing}
                refreshSignal={refreshSignal}
              />
            </div>
          ))}
        </ResponsiveGridLayout>
      )}
    </div>
  );
}
