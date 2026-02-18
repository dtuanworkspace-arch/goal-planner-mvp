import { Target } from "lucide-react";
import type { GoalData, Metric, Task } from "@/data/mock-data";
import ProgressBar from "./ProgressBar";
import GoalHeader from "./GoalHeader";
import PhaseGroup from "./PhaseGroup";

interface MainCanvasProps {
  data: GoalData | null;
  selectedTaskId: string | null;
  onSelectTask: (task: Task) => void;
  onChatTask: (task: Task) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateMetrics?: (metrics: Metric[]) => void;
}

const MainCanvas = ({
  data,
  selectedTaskId,
  onSelectTask,
  onChatTask,
  onToggleTask,
  onUpdateMetrics,
}: MainCanvasProps) => {
  if (!data) {
    return (
      <div className="flex min-h-screen flex-1 flex-col items-center justify-center text-center">
        <Target size={48} className="text-muted-foreground/50" />
        <p className="mt-4 text-lg font-medium text-foreground">Chưa có mục tiêu nào</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Bấm "New Goal" để tạo mục tiêu mới và AI sẽ xây dựng lộ trình cho bạn.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <ProgressBar progress={data.goal.progress} />

      <div className="mx-auto w-full max-w-2xl flex-1 px-8 py-10">
        <GoalHeader
          title={data.goal.title}
          description={data.goal.description}
          dateRange={data.goal.dateRange}
          progress={data.goal.progress}
          metrics={data.goal.metrics}
          onUpdateMetrics={(metrics) => onUpdateMetrics?.(metrics)}
        />

        {/* Roadmap */}
        <div className="mt-10">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Roadmap
          </h2>
          {data.roadmap.map((phase) => (
            <PhaseGroup
              key={phase.phase_name}
              phase={phase}
              selectedTaskId={selectedTaskId}
              onSelectTask={onSelectTask}
              onChatTask={onChatTask}
              onToggleTask={onToggleTask}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MainCanvas;
