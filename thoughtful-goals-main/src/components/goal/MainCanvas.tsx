import { Target, Sparkles } from "lucide-react";
import type { GoalData, Metric, Task, Phase } from "@/data/mock-data";
import ProgressBar from "./ProgressBar";
import GoalHeader from "./GoalHeader";
import PhaseGroup from "./PhaseGroup";

interface MainCanvasProps {
  data: GoalData | null;
  selectedTaskId: string | null;
  onSelectTask: (task: Task) => void;
  onChatTask: (task: Task) => void;
  onToggleTask?: (taskId: string) => void;
  onChangeTaskStatus: (taskId: string, newStatus: "pending" | "done" | "not_done" | "stop") => void;
  onUpdateMetrics?: (metrics: Metric[]) => void;
  onUpdateGoal?: (updates: { title?: string; description?: string }) => void;
  onUpdatePhase?: (phaseId: string, updates: { phase_name?: string }) => void;
  onDeletePhase?: (phaseId: string) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask?: (phaseId: string, taskId: string) => void;
  onAddTask?: (phaseId: string) => void;
  onOpenJourney?: () => void;
}

const MainCanvas = ({
  data,
  selectedTaskId,
  onSelectTask,
  onChatTask,
  onToggleTask,
  onChangeTaskStatus,
  onUpdateMetrics,
  onUpdateGoal,
  onUpdatePhase,
  onDeletePhase,
  onUpdateTask,
  onDeleteTask,
  onAddTask,
  onOpenJourney,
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
    <div className="flex h-screen flex-1 flex-col overflow-hidden">
      <ProgressBar progress={data.goal.progress} />

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-8 py-10 overflow-hidden">
        <GoalHeader
          title={data.goal.title}
          description={data.goal.description}
          dateRange={data.goal.dateRange}
          progress={data.goal.progress}
          metrics={data.goal.metrics}
          onUpdateGoal={onUpdateGoal}
          onUpdateMetrics={(metrics) => onUpdateMetrics?.(metrics)}
        />

        {/* Roadmap */}
        <div className="mt-8 flex flex-1 flex-col overflow-hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Roadmap
            </h2>
            
            <button 
              onClick={onOpenJourney}
              className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
            >
              <Sparkles size={14} />
              Turn it into a journey
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pb-24 pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {data.roadmap.map((phase) => (
              <PhaseGroup
                key={phase.id || phase.phase_name}
                phase={phase}
                selectedTaskId={selectedTaskId}
                onSelectTask={onSelectTask}
                onChatTask={onChatTask}
                onToggleTask={onToggleTask}
                onChangeTaskStatus={onChangeTaskStatus}
                onUpdatePhase={onUpdatePhase}
                onDeletePhase={onDeletePhase}
                onUpdateTask={onUpdateTask}
                onDeleteTask={onDeleteTask}
                onAddTask={onAddTask}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainCanvas;
