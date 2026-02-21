import { useState, useEffect, useRef } from "react";
import { RefreshCw, Pencil, Check, X, Plus, Trash2, PlusCircle } from "lucide-react";
import type { Metric, Task, Phase } from "@/data/mock-data";

interface GoalHeaderProps {
  title: string;
  description: string;
  dateRange?: string;
  progress: number;
  metrics: Metric[];
  onUpdateGoal?: (updates: { title?: string; description?: string }) => void;
  onUpdateMetrics: (metrics: Metric[]) => void;
}

const GoalHeader = ({
  title,
  description,
  dateRange,
  progress,
  metrics,
  onUpdateGoal,
  onUpdateMetrics,
}: GoalHeaderProps) => {
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [localMetrics, setLocalMetrics] = useState<Metric[]>(metrics);
  
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [localTitle, setLocalTitle] = useState(title);
  const [localDesc, setLocalDesc] = useState(description);
  
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editingMetrics) setLocalMetrics([...metrics]);
  }, [metrics, editingMetrics]);

  useEffect(() => {
    setLocalTitle(title);
    setLocalDesc(description);
  }, [title, description]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isEditingDesc && descInputRef.current) {
      descInputRef.current.focus();
      descInputRef.current.select();
    }
  }, [isEditingDesc]);

  const offTrack = progress < 40;

  const handleTitleBlur = () => {
    setIsEditingTitle(false);
    if (localTitle.trim() !== title && onUpdateGoal) {
      onUpdateGoal({ title: localTitle.trim() });
    } else {
      setLocalTitle(title);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTitleBlur();
    } else if (e.key === "Escape") {
      setLocalTitle(title);
      setIsEditingTitle(false);
    }
  };

  const handleDescBlur = () => {
    setIsEditingDesc(false);
    if (localDesc.trim() !== description && onUpdateGoal) {
      onUpdateGoal({ description: localDesc.trim() });
    } else {
      setLocalDesc(description);
    }
  };

  const handleDescKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.shiftKey === false) {
      e.preventDefault();
      handleDescBlur();
    } else if (e.key === "Escape") {
      setLocalDesc(description);
      setIsEditingDesc(false);
    }
  };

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
      <div className="mb-1 flex items-start justify-between group">
        <div className="flex-1">
          {/* Title - Inline Editable */}
          {isEditingTitle ? (
            <input
              ref={titleInputRef}
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={handleTitleKeyDown}
              className="w-full text-2xl font-bold bg-transparent border-b border-primary outline-none"
            />
          ) : (
            <h1 
              onClick={() => setIsEditingTitle(true)}
              className="text-2xl font-bold leading-tight cursor-text hover:bg-accent/50 rounded px-1 -mx-1 transition-colors"
            >
              {title}
            </h1>
          )}
          
          {/* Description - Inline Editable */}
          {isEditingDesc ? (
            <textarea
              ref={descInputRef}
              value={localDesc}
              onChange={(e) => setLocalDesc(e.target.value)}
              onBlur={handleDescBlur}
              onKeyDown={handleDescKeyDown}
              className="w-full mt-1 text-sm bg-transparent border-b border-primary outline-none resize-none min-h-[40px]"
              rows={2}
            />
          ) : (
            <p 
              onClick={() => setIsEditingDesc(true)}
              className="mt-1 text-sm text-muted-foreground cursor-text hover:bg-accent/50 rounded px-1 -mx-1 transition-colors"
            >
              {description || "Click to add description..."}
            </p>
          )}
        </div>
        
        {/* Hover toolbar */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-2">
          <button
            onClick={() => setIsEditingTitle(true)}
            className="p-1.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            title="Edit"
          >
            <Pencil size={14} />
          </button>
          {offTrack && (
            <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
              <RefreshCw size={12} />
              Re-plan
            </button>
          )}
        </div>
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
          /* ========================================================= */
          /* GIAO DIỆN HIỂN THỊ METRICS SIÊU XỊN NẰM Ở ĐÂY NÈ ÔNG ƠI  */
          /* ========================================================= */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {metrics.map((metric, idx) => {
              const m = metric as any; 
              const percentage = Math.min(100, m.target > 0 ? (m.current / m.target) * 100 : 0) || 0;

              return (
                <div key={idx} className="flex flex-col p-4 border border-border rounded-xl bg-card shadow-sm hover:shadow-md transition-shadow">
                  {/* Tên & Số liệu */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm text-foreground">{m.label}</span>
                    <span className="text-xs font-medium text-muted-foreground">
                      <span className="text-foreground text-sm font-bold">{m.current}</span> / {m.target} {m.unit || ""}
                    </span>
                  </div>

                  {/* Thanh Progress Bar */}
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden mb-4">
                    <div 
                      className="h-full bg-primary transition-all duration-500 ease-in-out" 
                      style={{ width: `${percentage}%` }} 
                    />
                  </div>

                  {/* Hệ số điểm nỗ lực */}
                  {m.rules && (
                    <div className="flex items-center justify-between gap-2 mt-auto text-[10px] font-medium bg-muted/40 p-2.5 rounded-lg border border-border/50">
                      <span className="text-green-600 dark:text-green-500 flex items-center gap-1">
                        ✅ {m.rules.done > 0 ? `+${m.rules.done}` : m.rules.done}
                      </span>
                      <span className="text-red-500 flex items-center gap-1">
                        ❌ {m.rules.not_done > 0 ? `+${m.rules.not_done}` : m.rules.not_done}
                      </span>
                      <span className="text-orange-500 flex items-center gap-1">
                        ⏳ {m.rules.pending > 0 ? `+${m.rules.pending}` : m.rules.pending}
                      </span>
                      <span className="text-gray-500 flex items-center gap-1">
                        🛑 {m.rules.stop > 0 ? `+${m.rules.stop}` : m.rules.stop}
                      </span>
                    </div>
                  )}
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
