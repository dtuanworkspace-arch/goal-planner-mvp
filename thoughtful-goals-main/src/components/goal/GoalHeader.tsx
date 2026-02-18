import { useState, useEffect } from "react";
import { RefreshCw, Pencil, Check, X, Plus } from "lucide-react";
import type { Metric } from "@/data/mock-data";

interface GoalHeaderProps {
  title: string;
  description: string;
  dateRange?: string;
  progress: number;
  metrics: Metric[];
  onUpdateMetrics: (metrics: Metric[]) => void;
}

const GoalHeader = ({
  title,
  description,
  dateRange,
  progress,
  metrics,
  onUpdateMetrics,
}: GoalHeaderProps) => {
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [localMetrics, setLocalMetrics] = useState<Metric[]>(metrics);

  useEffect(() => {
    if (!editingMetrics) setLocalMetrics([...metrics]);
  }, [metrics, editingMetrics]);

  const offTrack = progress < 40;

  const handleStartEdit = () => {
    setLocalMetrics([...metrics]);
    setEditingMetrics(true);
  };

  const handleSave = () => {
    onUpdateMetrics(localMetrics);
    setEditingMetrics(false);
  };

  const handleCancel = () => {
    setLocalMetrics([...metrics]);
    setEditingMetrics(false);
  };

  const handleMetricChange = (index: number, field: "label" | "current" | "target", value: string | number) => {
    setLocalMetrics((prev) =>
      prev.map((m, i) =>
        i === index ? { ...m, [field]: typeof value === "string" ? value : Number(value) || 0 } : m
      )
    );
  };

  const handleAddMetric = () => {
    setLocalMetrics((prev) => [...prev, { label: "Metric mới", current: 0, target: 10, unit: "" }]);
  };

  const handleRemoveMetric = (index: number) => {
    if (localMetrics.length <= 1) return;
    setLocalMetrics((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="mb-1 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {offTrack && (
          <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
            <RefreshCw size={12} />
            Re-plan
          </button>
        )}
      </div>

      {dateRange && (
        <span className="mt-2 inline-block rounded-sm bg-accent px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {dateRange}
        </span>
      )}

      {/* Metrics */}
      <div className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Metrics
          </span>
          {!editingMetrics ? (
            <button
              onClick={handleStartEdit}
              className="flex items-center gap-1 rounded px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Pencil size={12} />
              Edit
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={handleSave}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent"
              >
                <Check size={12} />
                Save
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent"
              >
                <X size={12} />
                Cancel
              </button>
            </div>
          )}
        </div>

        {editingMetrics ? (
          <div className="flex flex-col gap-3">
            {localMetrics.map((m, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2 rounded-md border border-border p-2">
                <input
                  value={m.label}
                  onChange={(e) => handleMetricChange(i, "label", e.target.value)}
                  className="w-28 rounded border border-border bg-background px-2 py-1 text-sm"
                  placeholder="Label"
                />
                <input
                  type="number"
                  value={m.current}
                  onChange={(e) => handleMetricChange(i, "current", e.target.value)}
                  className="w-16 rounded border border-border bg-background px-2 py-1 text-sm"
                />
                <span className="text-muted-foreground">→</span>
                <input
                  type="number"
                  value={m.target}
                  onChange={(e) => handleMetricChange(i, "target", e.target.value)}
                  className="w-16 rounded border border-border bg-background px-2 py-1 text-sm"
                />
                <input
                  value={m.unit || ""}
                  onChange={(e) =>
                    setLocalMetrics((prev) =>
                      prev.map((x, j) => (j === i ? { ...x, unit: e.target.value } : x))
                    )
                  }
                  className="w-16 rounded border border-border bg-background px-2 py-1 text-sm"
                  placeholder="unit"
                />
                <button
                  onClick={() => handleRemoveMetric(i)}
                  disabled={localMetrics.length <= 1}
                  className="rounded p-1 text-muted-foreground hover:bg-destructive/20 hover:text-destructive disabled:opacity-40"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              onClick={handleAddMetric}
              className="flex w-fit items-center gap-1 rounded-md border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/50 hover:text-foreground"
            >
              <Plus size={12} />
              Thêm metric
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-6">
            {metrics.map((m) => {
              const pct = m.target > 0 ? Math.round((m.current / m.target) * 100) : 0;
              const suffix = m.unit ? ` ${m.unit}` : "";
              return (
                <div key={m.label} className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">{m.label}</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-semibold">
                      {m.current}
                      {suffix}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      → {m.target}
                      {suffix}
                    </span>
                  </div>
                  <div className="h-0.5 w-24 rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-foreground/50 transition-all duration-500"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default GoalHeader;
