import { useState } from "react";
import { Check, MessageSquare, Pencil } from "lucide-react";
import type { Task } from "@/data/mock-data";

interface TaskItemProps {
  task: Task;
  onSelect: (task: Task) => void;
  onChat: (task: Task) => void;
  onToggle: (taskId: string) => void;
  isSelected: boolean;
}

const TaskItem = ({ task, onSelect, onChat, onToggle, isSelected }: TaskItemProps) => {
  const [hovered, setHovered] = useState(false);
  const isDone = task.status === "done";

  return (
    <div
      className={`group relative flex items-start gap-3 rounded-md px-2 py-1.5 transition-colors cursor-pointer ${
        isSelected ? "bg-accent" : "hover:bg-accent/50"
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(task)}
    >
      {/* Checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle(task.id);
        }}
        className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full border transition-all ${
          isDone
            ? "border-foreground/30 bg-foreground/10"
            : "border-border hover:border-foreground/40"
        }`}
      >
        {isDone && <Check size={11} strokeWidth={2.5} className="text-foreground/50" />}
      </button>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={`text-sm leading-snug ${
            isDone ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {task.title}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{task.date}</span>
          {task.tags?.map((tag) => (
            <span
              key={tag}
              className="rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Hover actions */}
      {hovered && (
        <div className="absolute right-2 top-1.5 flex items-center gap-0.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onChat(task);
            }}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            title="Chat with AI"
          >
            <MessageSquare size={14} />
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            title="Edit"
          >
            <Pencil size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
