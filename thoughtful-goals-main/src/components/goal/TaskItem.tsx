import { useState, useRef, useEffect } from "react";
import { MessageSquare, Camera, Trash2, Circle, CheckCircle2, XCircle, Slash, Link as LinkIcon, Paperclip, AlignLeft } from "lucide-react";
import type { Task } from "@/data/mock-data";

interface TaskItemProps {
  task: Task;
  phaseId?: string;
  onSelect: (task: Task) => void;
  onChat: (task: Task) => void;
  onChangeTaskStatus: (taskId: string, newStatus: "pending" | "done" | "not_done" | "stop") => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask?: (taskId: string) => void;
  isSelected: boolean;
  draggable?: boolean;
  onDragStart?: React.DragEventHandler<HTMLDivElement>;
  onMoveTask?: (draggedTaskId: string, targetTaskId: string) => void;
  onMoveTaskAcrossPhases?: (payload: { taskId: string; fromPhaseId: string; toPhaseId: string }) => void;
}

const TaskItem = ({ task, phaseId = "", onSelect, onChat, onChangeTaskStatus, onUpdateTask, onDeleteTask, isSelected, draggable, onDragStart, onMoveTask, onMoveTaskAcrossPhases }: TaskItemProps) => {
  const [hovered, setHovered] = useState(false);
  const [proofImages, setProofImages] = useState<string[]>(task.proofImages ?? []);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState<string>(task.personalNote ?? "");
  const [title, setTitle] = useState<string>(task.title);
  const [description, setDescription] = useState<string>(task.description ?? "");

  useEffect(() => {
    setProofImages(task.proofImages ?? []);
    setNotes(task.personalNote ?? "");
    setTitle(task.title);
    setDescription(task.description ?? "");
  }, [task]);

  const triggerUpload = () => fileInputRef.current?.click();
  const handleDragStartInternal = (e: React.DragEvent<HTMLDivElement>) => {
    if (!draggable) return;
    const payload = { type: 'task', taskId: task.id, fromPhaseId: phaseId ?? '' };
    try { e.dataTransfer.setData('application/json', JSON.stringify(payload)); } catch {}
    if (onDragStart) onDragStart(e);
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const readers: Promise<string>[] = [];
    Array.from(files).forEach((f) => {
      const p = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => resolve("");
        reader.readAsDataURL(f);
      });
      readers.push(p);
    });
    Promise.all(readers).then((urls) => {
      const newImages = urls.filter((u) => typeof u === "string" && u.length > 0) as string[];
      const merged = [...proofImages, ...newImages];
      setProofImages(merged);
      onUpdateTask?.(task.id, { proofImages: merged });
    });
    if (e.currentTarget) e.currentTarget.value = "";
  };

  // Minimal status icon rendering
  const renderStatusIcon = () => {
    switch (task.status) {
      case "pending": return <Circle size={16} className="text-muted-foreground" />;
      case "done": return <CheckCircle2 size={16} className="text-green-500" />;
      case "not_done": return <XCircle size={16} className="text-red-500" />;
      case "stop": return <Slash size={16} className="text-gray-500" />;
      default: return <Circle size={16} className="text-muted-foreground" />;
    }
  };

  const cycleStatus = () => {
    const order: Task['status'][] = ["pending","done","not_done","stop"];
    const idx = order.indexOf(task.status);
    const next = order[(idx+1) % order.length];
    onUpdateTask?.(task.id, { status: next } as Partial<Task>);
  };

  // drag payload (intra-phase and cross-phase support in later patches)
  const onDragStartHandler = (e: React.DragEvent) => {
    if (!draggable) return;
    const payload = { type: 'task', taskId: task.id, fromPhaseId: phaseId };
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    onDragStart?.(task.id);
  };
  const onDropHandler = (e: React.DragEvent) => {
    if (!draggable) return;
    try {
      const raw = e.dataTransfer.getData("application/json");
      if (raw) {
        const payload = JSON.parse(raw);
        if (payload?.type === 'task') {
          if (payload.fromPhaseId && payload.fromPhaseId !== (phaseId ?? "")) {
            onMoveTaskAcrossPhases?.({ taskId: payload.taskId, fromPhaseId: payload.fromPhaseId, toPhaseId: phaseId ?? "" });
          } else {
            onMoveTask?.(payload.taskId, task.id);
          }
        }
      }
    } catch { /* ignore */ }
  };

  // Rich UI body
  const lightTitle = title || task.title;
  return (
    <div
      draggable={Boolean(draggable)}
      onDragStart={onDragStart ? (e) => onDragStart?.(task.id) : onDragStart}
      onDragOver={(e) => { if (draggable) e.preventDefault(); }}
      onDrop={onDropHandler}
      className={`group rounded-md p-2 ${isSelected ? 'bg-muted/20' : 'bg-transparent'}`}
      onClick={() => onSelect(task)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={cycleStatus} aria-label="toggle-status" className="p-1 rounded hover:bg-muted/20">
            {renderStatusIcon()}
          </button>
          <span className={`text-base ${task.status === 'done' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
            {lightTitle}
          </span>
        </div>
        {/** Hover toolbar on the right */}
        {hovered && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e)=>{ e.stopPropagation(); if (task.externalLink) window.open(task.externalLink, "_blank"); }} aria-label="open-link" className="p-1 rounded hover:bg-muted/20">
              <LinkIcon size={14} />
            </button>
            <button onClick={(e)=>{ e.stopPropagation(); triggerUpload(); }} aria-label="upload-proof" className="p-1 rounded hover:bg-muted/20">
              <Camera size={14} />
            </button>
            <button onClick={(e)=>{ e.stopPropagation(); setNotesOpen((s)=>!s); }} aria-label="notes" className="p-1 rounded hover:bg-muted/20">
              <AlignLeft size={14} />
            </button>
            {onDeleteTask && (
              <button onClick={(e)=>{ e.stopPropagation(); onDeleteTask(task.id); }} aria-label="delete" className="p-1 rounded hover:bg-destructive/20">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-1 text-sm text-foreground opacity-90">{description}</div>
      {notesOpen && (
        <textarea value={notes} onChange={(e)=> setNotes(e.target.value)} onBlur={() => onUpdateTask?.(task.id, { personalNote: notes })} placeholder="Notes..." className="w-full mt-2 bg-muted/20 p-2 text-sm" rows={3} />
      )}

      {/* Proofs */}
      <div className="mt-2 grid grid-cols-4 gap-2">
        {proofImages.map((src, idx) => (
          <img key={idx} src={src} alt={`proof-${idx}`} className="h-14 w-14 object-cover rounded" onClick={() => setViewerIndex(idx)} />
        ))}
      </div>
      {viewerIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setViewerIndex(null)}>
          <img src={proofImages[viewerIndex]} className="max-h-screen max-w-screen" alt="proof-view" />
        </div>
      )}
      <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
    </div>
  );
};

export default TaskItem;
