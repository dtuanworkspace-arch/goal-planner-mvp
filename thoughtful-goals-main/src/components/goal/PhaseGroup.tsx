import { useState, useRef, useEffect } from "react";
import { ChevronRight, Pencil, Trash2, PlusCircle } from "lucide-react";
import type { Phase, Task } from "@/data/mock-data";
import TaskItem from "./TaskItem";

interface PhaseGroupProps {
  phase: Phase;
  selectedTaskId: string | null;
  onSelectTask: (task: Task) => void;
  onChatTask: (task: Task) => void;
  onToggleTask?: (taskId: string) => void;
  onChangeTaskStatus: (taskId: string, newStatus: "pending" | "done" | "not_done" | "stop") => void;
  onUpdatePhase?: (phaseId: string, updates: Partial<Phase>) => void;
  onDeletePhase?: (phaseId: string) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask?: (phaseId: string, taskId: string) => void;
  onAddTask?: (phaseId: string) => void;
}

const PhaseGroup = ({
  phase,
  selectedTaskId,
  onSelectTask,
  onChatTask,
  onToggleTask,
  onChangeTaskStatus,
  onUpdatePhase,
  onDeletePhase,
  onUpdateTask,
  onDeleteTask,
  onAddTask,
}: PhaseGroupProps) => {
  const [open, setOpen] = useState(phase.is_active);
  const [isEditingName, setIsEditingName] = useState(false);
  const [localPhaseName, setLocalPhaseName] = useState(phase.phase_name);
  const [hovered, setHovered] = useState(false);

  const phaseInputRef = useRef<HTMLInputElement>(null);
  const doneCount = phase.tasks.filter((t) => t.status === "done").length;

  // Drag-and-drop: intra-phase move (basic implementation)
  const moveTaskWithinPhase = (draggedTaskId: string, targetTaskId: string) => {
    const idxFrom = phase.tasks.findIndex((t) => t.id === draggedTaskId);
    const idxTo = phase.tasks.findIndex((t) => t.id === targetTaskId);
    if (idxFrom < 0 || idxTo < 0 || idxFrom === idxTo) return;
    const newTasks = [...phase.tasks];
    const [dragged] = newTasks.splice(idxFrom, 1);
    newTasks.splice(idxTo, 0, dragged);
    if (onUpdatePhase) onUpdatePhase(phase.id ?? phase.phase_name, { tasks: newTasks } as any);
  };

  useEffect(() => {
    setLocalPhaseName(phase.phase_name);
  }, [phase.phase_name]);

  useEffect(() => {
    if (isEditingName && phaseInputRef.current) {
      phaseInputRef.current.focus();
      phaseInputRef.current.select();
    }
  }, [isEditingName]);

  const handlePhaseNameBlur = () => {
    setIsEditingName(false);
    if (localPhaseName.trim() !== phase.phase_name && onUpdatePhase) {
      onUpdatePhase(phase.id || phase.phase_name, { phase_name: localPhaseName.trim() });
    } else {
      setLocalPhaseName(phase.phase_name);
    }
  };

  const handlePhaseNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handlePhaseNameBlur();
    } else if (e.key === "Escape") {
      setLocalPhaseName(phase.phase_name);
      setIsEditingName(false);
    }
  };

  // Phase date editor (inline light-weight)
  const PhaseDates = () => {
    const s = (phase as any).startDate;
    const e = (phase as any).endDate;
    if (s == null && e == null) return null;
    return (
      <span className="flex items-center gap-2 text-xs text-muted-foreground ml-2 group-hover:opacity-100 opacity-70 transition-opacity">
        Start
        <input type="date" value={s ?? ""} onChange={(ev) => onUpdatePhase?.(phase.id ?? "", { startDate: ev.target.value } as Partial<Phase>)} className="bg-transparent border rounded px-1 py-0.5" />
        End
        <input type="date" value={e ?? ""} onChange={(ev) => onUpdatePhase?.(phase.id ?? "", { endDate: ev.target.value } as Partial<Phase>)} className="bg-transparent border rounded px-1 py-0.5" />
      </span>
    );
  };

  return (
    <div className="mb-2 group" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="flex items-center gap-2 rounded-md px-1 py-1.5 text-left transition-colors hover:bg-muted/5">
        <button onClick={() => setOpen(!open)} className="flex-shrink-0">
          <ChevronRight size={14} className={`text-muted-foreground transition-transform ${open ? "rotate-90" : ""}`} />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isEditingName ? (
            <input ref={phaseInputRef} value={localPhaseName} onChange={(e)=> setLocalPhaseName(e.target.value)} onBlur={handlePhaseNameBlur} onKeyDown={handlePhaseNameKeyDown} onClick={(e)=>e.stopPropagation()} className="flex-1 bg-transparent border-b border-primary px-1 py-0.5 text-xl font-semibold outline-none" />
          ) : (
            <span onClick={() => setIsEditingName(true)} className="text-xl font-semibold border-b border-border/50 pb-2 cursor-text hover:bg-muted/5 rounded px-1 -mx-1 truncate">{phase.phase_name}</span>
          )}
          <span className="text-xs text-muted-foreground">{doneCount}/{phase.tasks.length}</span>
        </div>
        <PhaseDates />
        {hovered && (
          <div className="flex items-center gap-0.5 opacity-100 transition-opacity">
            <button onClick={(e)=>{ e.stopPropagation(); if (onAddTask) onAddTask(phase.id ?? phase.phase_name); }} className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted/20" title="Add task">
              <PlusCircle size={14} />
            </button>
            <button onClick={(e)=>{ e.stopPropagation(); setIsEditingName(true); }} className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted/20" title="Edit phase">
              <Pencil size={14} />
            </button>
            {onDeletePhase && (
              <button onClick={(e)=>{ e.stopPropagation(); onDeletePhase(phase.id ?? phase.phase_name); }} className="rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive" title="Delete phase">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {open && (
        <div className="ml-3 mt-1 flex flex-col gap-0.5 border-l border-border pl-3">
          {phase.tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isSelected={selectedTaskId === task.id}
              onSelect={onSelectTask}
              onChat={onChatTask}
              onChangeTaskStatus={onChangeTaskStatus}
              onUpdateTask={onUpdateTask ? (taskId, updates) => onUpdateTask(taskId, updates) : undefined}
              onDeleteTask={onDeleteTask ? (tId) => onDeleteTask(phase.id ?? phase.phase_name, tId) : undefined}
              draggable={true}
              onMoveTask={moveTaskWithinPhase}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PhaseGroup;
