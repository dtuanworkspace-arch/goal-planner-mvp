import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Phase, Task } from "@/data/mock-data";
import TaskItem from "./TaskItem";

interface PhaseGroupProps {
  phase: Phase;
  selectedTaskId: string | null;
  onSelectTask: (task: Task) => void;
  onChatTask: (task: Task) => void;
  onToggleTask: (taskId: string) => void;
}

const PhaseGroup = ({
  phase,
  selectedTaskId,
  onSelectTask,
  onChatTask,
  onToggleTask,
}: PhaseGroupProps) => {
  const [open, setOpen] = useState(phase.is_active);
  const doneCount = phase.tasks.filter((t) => t.status === "done").length;

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 rounded-md px-1 py-1.5 text-left transition-colors hover:bg-accent/50"
      >
        <ChevronRight
          size={14}
          className={`text-muted-foreground transition-transform ${open ? "rotate-90" : ""}`}
        />
        <span className="text-sm font-semibold">{phase.phase_name}</span>
        <span className="text-xs text-muted-foreground">
          {doneCount}/{phase.tasks.length}
        </span>
      </button>

      {open && (
        <div className="ml-3 mt-1 flex flex-col gap-0.5 border-l border-border pl-3">
          {phase.tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isSelected={selectedTaskId === task.id}
              onSelect={onSelectTask}
              onChat={onChatTask}
              onToggle={onToggleTask}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PhaseGroup;
