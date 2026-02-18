import type { Metric } from "@/data/mock-data";

interface MetricsRowProps {
  metrics: Metric[];
}

const MetricsRow = ({ metrics }: MetricsRowProps) => {
  return (
    <div className="flex gap-6">
      {metrics.map((m) => {
        const pct = Math.round((m.current / m.target) * 100);
        return (
          <div key={m.label} className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{m.label}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-semibold">{m.current}</span>
              <span className="text-xs text-muted-foreground">→ {m.target}</span>
            </div>
            <div className="h-0.5 w-24 rounded-full bg-border">
              <div
                className="h-full rounded-full bg-foreground/50 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MetricsRow;
