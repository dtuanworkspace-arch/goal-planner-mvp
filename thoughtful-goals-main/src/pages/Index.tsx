import { useState, useEffect, useCallback, useRef } from "react";
import { MessageSquare, X, Trophy, Target, Clock, Wand2, PenTool, PlusCircle, Trash2, Link as LinkIcon, AlertCircle, Settings2, Type, AlignLeft, Map, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { type GoalData, type Metric, type Task, type Phase } from "@/data/mock-data";
import { SCENARIOS } from "@/data/mockScenarios";
import LeftSidebar from "@/components/goal/LeftSidebar";
import MainCanvas from "@/components/goal/MainCanvas";
import RightPanel from "@/components/goal/RightPanel";
import NewGoalDialog from "@/components/goal/NewGoalDialog";

type PanelMode = "detail" | "chat";

// Multi-goal persistence state
const loadGoalsFromLocal = (): GoalData[] => {
  try {
    const raw = localStorage.getItem("my_goals_list");
    if (raw) {
      const parsed = JSON.parse(raw) as GoalData[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
};

// ==========================================
// NOTION-STYLE BLOCK EDITOR: TỰ TẠO MỤC TIÊU VỚI SLASH COMMANDS
// ==========================================
const NotionStyleBuilderDialog = ({ open, onClose, onSave }: { open: boolean, onClose: () => void, onSave: (data: GoalData) => void }) => {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [metrics, setMetrics] = useState<any[]>([]);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [cmdInput, setCmdInput] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands = [
    { id: "title", label: "Title", icon: Type, desc: "Tiêu đề mục tiêu lớn" },
    { id: "desc", label: "Description", icon: AlignLeft, desc: "Mô tả chi tiết" },
    { id: "metric", label: "Metric", icon: Target, desc: "Chỉ số đo lường" },
    { id: "phase", label: "Phase", icon: Map, desc: "Chặng đường mới" },
    { id: "task", label: "Task", icon: CheckSquare, desc: "Bài tập mới" },
  ];

  const filteredCommands = commands.filter(c => 
    c.label.toLowerCase().includes(cmdInput.toLowerCase().replace("/", ""))
  );

  const titleRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const phaseRefs = useRef<(HTMLInputElement | null)[]>([]);
  const taskRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (open) {
      setTitle("");
      setDesc("");
      setMetrics([]);
      setPhases([]);
      setCmdInput("");
      setShowMenu(false);
    }
  }, [open]);

  useEffect(() => {
    if (cmdInput.startsWith("/")) {
      setShowMenu(true);
      setSelectedIndex(0);
    } else {
      setShowMenu(false);
    }
  }, [cmdInput]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showMenu) return;
    
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex].id);
      }
    } else if (e.key === "Escape") {
      setShowMenu(false);
      setCmdInput("");
    }
  };

  const executeCommand = (cmdId: string) => {
    switch (cmdId) {
      case "title":
        break;
      case "desc":
        break;
      case "metric":
        setMetrics([...metrics, { 
          label: "", 
          unit: "điểm", 
          current: 0, 
          target: 100, 
          rules: { done: 1, not_done: -0.5, pending: 0, stop: -1 } 
        }]);
        break;
      case "phase":
        setPhases([...phases, {
          id: `phase-${Date.now()}`,
          phase_name: "",
          is_active: phases.length === 0,
          tasks: []
        }]);
        break;
      case "task":
        if (phases.length === 0) {
          toast.error("Vui lòng tạo Phase trước!");
          return;
        }
        const lastPhaseIdx = phases.length - 1;
        const newTask: Task = {
          id: `task-${Date.now()}`,
          title: "",
          type: "document",
          status: "todo",
          duration: "60m",
          metricLabel: metrics[0]?.label || "",
        };
        const updatedPhases = [...phases];
        updatedPhases[lastPhaseIdx].tasks.push(newTask);
        setPhases(updatedPhases);
        break;
    }
    setCmdInput("");
    setShowMenu(false);
    
    setTimeout(() => {
      if (cmdId === "title" && titleRef.current) titleRef.current.focus();
      else if (cmdId === "desc" && descRef.current) descRef.current.focus();
      else if (cmdId === "metric") {
        const metricInputs = document.querySelectorAll('[data-metric-label]');
        if (metricInputs[metricInputs.length - 1] instanceof HTMLInputElement) {
          (metricInputs[metricInputs.length - 1] as HTMLInputElement).focus();
        }
      }
      else if (cmdId === "phase") {
        const phaseInputs = phaseRefs.current.filter(Boolean);
        if (phaseInputs[phaseInputs.length - 1]) phaseInputs[phaseInputs.length - 1]?.focus();
      }
      else if (cmdId === "task") {
        const taskInputs = taskRefs.current.filter(Boolean);
        if (taskInputs[taskInputs.length - 1]) taskInputs[taskInputs.length - 1]?.focus();
      }
    }, 50);
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error("Vui lòng nhập tên mục tiêu!");
      return;
    }
    if (phases.length === 0) {
      toast.error("Vui lòng tạo ít nhất 1 Phase!");
      return;
    }

    const allTasks = phases.flatMap(p => p.tasks);
    
    const newGoalData: GoalData = {
      goal: {
        id: `goal-${Date.now()}`,
        title: title.trim(),
        description: desc.trim() || "Mục tiêu do bạn tự thiết kế.",
        progress: 0,
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        metrics: metrics.length > 0 ? metrics : [{ label: "Default", unit: "điểm", current: 0, target: 100, rules: { done: 1, not_done: 0, pending: 0, stop: 0 } }],
      },
      roadmap: phases,
      chatHistory: [],
    };

    onSave(newGoalData);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-background w-full max-w-4xl rounded-xl shadow-2xl relative min-h-[80vh] my-8">
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur">
          <h2 className="text-xl font-bold flex items-center gap-2"><PenTool className="text-primary"/> Xây Dựng Mục Tiêu</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Title Block */}
          <div className="group relative">
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/50"
              placeholder="Tiêu đề mục tiêu..."
              autoFocus
            />
          </div>

          {/* Description Block */}
          <div className="group relative">
            <textarea
              ref={descRef}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full text-lg bg-transparent border-none outline-none placeholder:text-muted-foreground/50 resize-none min-h-[60px]"
              placeholder="Mô tả ngắn về mục tiêu..."
            />
          </div>

          {/* Metrics Blocks */}
          {metrics.map((m, idx) => (
            <div key={idx} className="flex flex-col gap-2 p-4 rounded-lg border border-border/50 bg-muted/20">
              <div className="flex items-center gap-2 mb-2">
                <Target size={16} className="text-blue-500" />
                <span className="text-xs font-medium text-muted-foreground uppercase">Metric Block</span>
              </div>
              <div className="flex gap-2">
                <input
                  data-metric-label
                  value={m.label}
                  onChange={(e) => { const newM = [...metrics]; newM[idx].label = e.target.value; setMetrics(newM); }}
                  className="flex-[2] bg-transparent border-b border-border focus:border-primary px-2 py-1 text-sm outline-none"
                  placeholder="Tên metric (VD: Thời gian học)"
                />
                <input
                  value={m.unit}
                  onChange={(e) => { const newM = [...metrics]; newM[idx].unit = e.target.value; setMetrics(newM); }}
                  className="w-24 bg-transparent border-b border-border focus:border-primary px-2 py-1 text-sm outline-none"
                  placeholder="Đơn vị"
                />
                <input
                  type="number"
                  value={m.target}
                  onChange={(e) => { const newM = [...metrics]; newM[idx].target = Number(e.target.value); setMetrics(newM); }}
                  className="w-24 bg-transparent border-b border-border focus:border-primary px-2 py-1 text-sm outline-none"
                  placeholder="Target"
                />
                <button onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))} className="text-destructive hover:bg-destructive/10 p-1 rounded"><Trash2 size={16}/></button>
              </div>
              <div className="flex gap-4 mt-2 text-xs">
                <label className="flex items-center gap-1"><span className="text-green-600">Done:</span>
                  <input type="number" step="0.5" value={m.rules.done} onChange={(e) => { const newM = [...metrics]; newM[idx].rules.done = Number(e.target.value); setMetrics(newM); }} className="w-12 bg-background border rounded px-1" />
                </label>
                <label className="flex items-center gap-1"><span className="text-red-500">Not Done:</span>
                  <input type="number" step="0.5" value={m.rules.not_done} onChange={(e) => { const newM = [...metrics]; newM[idx].rules.not_done = Number(e.target.value); setMetrics(newM); }} className="w-12 bg-background border rounded px-1" />
                </label>
                <label className="flex items-center gap-1"><span className="text-orange-400">Pending:</span>
                  <input type="number" step="0.5" value={m.rules.pending} onChange={(e) => { const newM = [...metrics]; newM[idx].rules.pending = Number(e.target.value); setMetrics(newM); }} className="w-12 bg-background border rounded px-1" />
                </label>
                <label className="flex items-center gap-1"><span className="text-gray-500">Stop:</span>
                  <input type="number" step="0.5" value={m.rules.stop} onChange={(e) => { const newM = [...metrics]; newM[idx].rules.stop = Number(e.target.value); setMetrics(newM); }} className="w-12 bg-background border rounded px-1" />
                </label>
              </div>
            </div>
          ))}

          {/* Phase & Task Blocks */}
          {phases.map((phase, phaseIdx) => (
            <div key={phase.id} className="flex flex-col gap-3 p-4 rounded-lg border border-l-4 border-l-purple-500 border-border/50 bg-muted/10">
              <div className="flex items-center gap-2">
                <Map size={16} className="text-purple-500" />
                <input
                  ref={(el) => { phaseRefs.current[phaseIdx] = el; }}
                  value={phase.phase_name}
                  onChange={(e) => { const newP = [...phases]; newP[phaseIdx].phase_name = e.target.value; setPhases(newP); }}
                  className="flex-1 bg-transparent border-b border-border focus:border-primary px-2 py-1 text-lg font-semibold outline-none"
                  placeholder="Tên Phase..."
                />
                <button onClick={() => setPhases(phases.filter((_, i) => i !== phaseIdx))} className="text-destructive hover:bg-destructive/10 p-1 rounded"><Trash2 size={16}/></button>
              </div>
              
              <div className="ml-6 space-y-2">
                {phase.tasks.map((task, taskIdx) => (
                  <div key={task.id} className="flex flex-col gap-2 p-2 rounded bg-background/50 border border-border/30">
                    <div className="flex items-center gap-2">
                      <CheckSquare size={14} className="text-green-500" />
                      <input
                        ref={(el) => { taskRefs.current[taskIdx] = el; }}
                        value={task.title}
                        onChange={(e) => { const newP = [...phases]; newP[phaseIdx].tasks[taskIdx].title = e.target.value; setPhases(newP); }}
                        className="flex-1 bg-transparent border-b border-border focus:border-primary px-2 py-1 text-sm outline-none"
                        placeholder="Tên task..."
                      />
                      <select
                        value={task.metricLabel || ""}
                        onChange={(e) => { const newP = [...phases]; newP[phaseIdx].tasks[taskIdx].metricLabel = e.target.value; setPhases(newP); }}
                        className="w-32 bg-transparent border-b border-border focus:border-primary px-2 py-1 text-sm outline-none"
                      >
                        <option value="">Chọn metric</option>
                        {metrics.map(m => <option key={m.label} value={m.label}>{m.label}</option>)}
                      </select>
                      <button onClick={() => { const newP = [...phases]; newP[phaseIdx].tasks = newP[phaseIdx].tasks.filter((_, i) => i !== taskIdx); setPhases(newP); }} className="text-destructive hover:bg-destructive/10 p-1 rounded"><Trash2 size={14}/></button>
                    </div>
                    <div className="flex items-center gap-2 ml-6">
                      <input
                        value={task.description || ""}
                        onChange={(e) => { const newP = [...phases]; newP[phaseIdx].tasks[taskIdx].description = e.target.value; setPhases(newP); }}
                        className="flex-1 bg-transparent border-b border-border/50 focus:border-primary px-2 py-1 text-xs text-muted-foreground outline-none"
                        placeholder="Mô tả (tùy chọn)..."
                      />
                      <input
                        value={task.externalLink || ""}
                        onChange={(e) => { const newP = [...phases]; newP[phaseIdx].tasks[taskIdx].externalLink = e.target.value; setPhases(newP); }}
                        className="flex-1 bg-transparent border-b border-border/50 focus:border-primary px-2 py-1 text-xs text-blue-500 outline-none"
                        placeholder="Link ngoài (tùy chọn)..."
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => { const newP = [...phases]; newP[phaseIdx].tasks.push({ id: `task-${Date.now()}`, title: "", type: "document", status: "pending", duration: "60m", metricLabel: metrics[0]?.label || "" }); setPhases(newP); }}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 ml-2"
                >
                  <PlusCircle size={12}/> Thêm task
                </button>
              </div>
            </div>
          ))}

          {/* Command Input */}
          <div className="relative mt-8 pt-4 border-t border-dashed">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-lg">/</span>
              <input
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none outline-none text-sm"
                placeholder="Type '/' to add a block..."
              />
            </div>
            
            {showMenu && filteredCommands.length > 0 && (
              <div className="absolute bottom-full left-0 w-64 bg-background rounded-lg shadow-lg border border-border overflow-hidden mb-2">
                {filteredCommands.map((cmd, idx) => (
                  <button
                    key={cmd.id}
                    onClick={() => executeCommand(cmd.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted ${idx === selectedIndex ? 'bg-muted' : ''}`}
                  >
                    <cmd.icon size={16} className="text-muted-foreground" />
                    <div className="text-left">
                      <div className="font-medium">{cmd.label}</div>
                      <div className="text-xs text-muted-foreground">{cmd.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 flex justify-end gap-3 p-4 border-t bg-background/95 backdrop-blur">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium rounded-md hover:bg-muted">Hủy</button>
          <button onClick={handleSave} className="bg-primary text-primary-foreground px-6 py-2 text-sm font-medium rounded-md hover:opacity-90 transition-opacity">Lưu Mục Tiêu</button>
        </div>
      </div>
    </div>
  );
};


const Index = () => {
  // Multi-goal persistence state
  const [goalsList, setGoalsList] = useState<GoalData[]>(loadGoalsFromLocal());
  const [currentGoalId, setCurrentGoalId] = useState<string | null>(null);

  // Helper to persist goals list
  const persistGoalsList = (list: GoalData[]) => {
    localStorage.setItem("my_goals_list", JSON.stringify(list));
  };

  // Compute the currently selected goal data
  const currentGoalData: GoalData | null = goalsList.find(g => g.goal.id === currentGoalId) ?? null;
  // Auto-select the first saved goal when available and no current selection
  useEffect(() => {
    if (!currentGoalId && goalsList.length > 0) {
      setCurrentGoalId(goalsList[0].goal.id ?? null);
    }
  }, [goalsList]);
  // ==========================================
  // THÊM LOCAL STORAGE TẠI ĐÂY
  // ==========================================
  const [goalData, setGoalData] = useState<GoalData | null>(() => {
    // Thử lấy data từ LocalStorage khi khởi tạo
    if (typeof window !== "undefined") {
      const savedData = localStorage.getItem("myGoalData");
      if (savedData) {
        try {
          return JSON.parse(savedData);
        } catch (error) {
          console.error("Lỗi khi parse dữ liệu từ LocalStorage:", error);
        }
      }
    }
    // Nếu không có thì lấy data mẫu ban đầu
    return SCENARIOS.initial;
  });

  // Lưu data vào LocalStorage mỗi khi goalData thay đổi
  useEffect(() => {
    if (goalData) {
      localStorage.setItem("myGoalData", JSON.stringify(goalData));
    }
  }, [goalData]);
  // ==========================================
  
  const [showChoiceDialog, setShowChoiceDialog] = useState(false);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [showManualDialog, setShowManualDialog] = useState(false);
  const [showJourneyModal, setShowJourneyModal] = useState(false);

  const [scoreDialogOpen, setScoreDialogOpen] = useState(false);
  const [pendingMockTask, setPendingMockTask] = useState<Task | null>(null);
  const [mockScore, setMockScore] = useState<string>("");

  const [panelOpen, setPanelOpen] = useState(false);
  const [panelMode, setPanelMode] = useState<PanelMode>("detail");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleSelectTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setPanelMode("detail");
    setPanelOpen(true);
  }, []);

  const handleChatTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setPanelMode("chat");
    setPanelOpen(true);
  }, []);

  // ĐÃ SỬA: Thay vì Toggle On/Off, giờ nhận vào trạng thái cụ thể để trừ/cộng điểm chính xác
  const handleChangeTaskStatus = useCallback((taskId: string, newStatus: "pending" | "done" | "not_done" | "stop") => {
    const currentTask = goalData?.roadmap.flatMap(p => p.tasks).find(t => t.id === taskId);
    if (!currentTask) return;

    // Chặn lại nếu là Mock Test và chuyển sang done
    if (newStatus === "done" && currentTask.isMockTest) {
      setPendingMockTask(currentTask);
      setMockScore(""); 
      setScoreDialogOpen(true);
      return; 
    }

    setGoalData((prev) => {
      if (!prev) return prev;
      
      const oldStatus = currentTask.status as string;

      // 1. Cập nhật roadmap với status mới
      const updatedRoadmap = prev.roadmap.map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus as any } : t
        ),
      }));

      // 2. Tính lại Progress (Dựa trên số task 'done')
      let doneCount = 0;
      let totalCount = 0;
      updatedRoadmap.forEach((p) =>
        p.tasks.forEach((t) => {
          totalCount++;
          if (t.status === "done") doneCount++;
        })
      );
      const newProgress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : prev.goal.progress;

      // 3. THUẬT TOÁN TÍNH CHỈ SỐ NỖ LỰC
      const metricLabelToUpdate = currentTask.metricLabel;
      let newMetrics = [...prev.goal.metrics];
      
      if (!currentTask.isMockTest && metricLabelToUpdate) {
        newMetrics = newMetrics.map(m => {
          if (m.label === metricLabelToUpdate) {
            // Lấy rules ra. Nếu không có (data cũ), set mặc định
            const rules = (m as any).rules || { done: 1, not_done: 0, pending: 0, stop: 0 };
            
            // Hoàn trả lại điểm của trạng thái cũ
            const oldScore = rules[oldStatus] || 0;
            // Cộng điểm của trạng thái mới vào
            const newScore = rules[newStatus] || 0;
            
            const pointDifference = newScore - oldScore;
            
            return { ...m, current: Number(Math.max(0, m.current + pointDifference).toFixed(2)) };
          }
          return m;
        });
      }

      return {
        ...prev,
        roadmap: updatedRoadmap,
        goal: { ...prev.goal, progress: newProgress, metrics: newMetrics },
      };
    });
  }, [goalData]);

  // Vẫn giữ lại hàm onToggleTask cũ lỡ MainCanvas của ông chưa kịp nâng cấp
  const handleToggleTask = useCallback((taskId: string) => {
    const task = goalData?.roadmap.flatMap(p => p.tasks).find(t => t.id === taskId);
    if (!task) return;
    const isDone = task.status === "done";
    handleChangeTaskStatus(taskId, isDone ? "pending" : "done");
  }, [goalData, handleChangeTaskStatus]);

  const handleSaveMockScore = () => {
    if (!pendingMockTask || mockScore === "") return;
    const finalScore = Number(mockScore);

    setGoalData((prev) => {
      if (!prev) return prev;
      
      const updatedRoadmap = prev.roadmap.map(phase => ({
        ...phase,
        tasks: phase.tasks.map(t => t.id === pendingMockTask.id ? { ...t, status: "done" as any } : t)
      }));

      // Mock test thì gán thẳng điểm chứ không cộng hệ số
      const updatedMetrics = prev.goal.metrics.map(m => 
        m.label === pendingMockTask.metricLabel ? { ...m, current: finalScore } : m
      );

      let doneCount = 0; let totalCount = 0;
      updatedRoadmap.forEach((p) => p.tasks.forEach((t) => {
          totalCount++; if (t.status === "done") doneCount++;
      }));
      const newProgress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : prev.goal.progress;

      return { ...prev, roadmap: updatedRoadmap, goal: { ...prev.goal, progress: newProgress, metrics: updatedMetrics } };
    });

    setScoreDialogOpen(false);
    setPendingMockTask(null);
    toast.success(`Đã cập nhật điểm số ${pendingMockTask.metricLabel}: ${finalScore}`);
  };

  const handleUpdateMetrics = useCallback((metrics: Metric[]) => {
    // Update metrics for the current goal in the goalsList
    if (!currentGoalId) return;
    setGoalsList((prev) => {
      const updated = prev.map((g) => {
        if (g.goal.id === currentGoalId) {
          return { ...g, goal: { ...g.goal, metrics } };
        }
        return g;
      });
      persistGoalsList(updated);
      return updated;
    });
  }, [currentGoalId]);

  const handleGenerateAI = useCallback(() => {
    setGoalData(SCENARIOS.generated);
    setShowAiDialog(false);
    setPanelOpen(false);
    setSelectedTask(null);
    toast.success("Kế hoạch đã được tạo!");
  }, []);

  const handleSaveManual = useCallback((newData: GoalData) => {
    // Merge into goalsList or add as new
    setGoalsList((prev) => {
      let updated: GoalData[] = [];
      const exists = prev.find((g) => g.goal.id === newData.goal.id);
      if (exists) {
        updated = prev.map((g) => (g.goal.id === newData.goal.id ? newData : g));
      } else {
        updated = [...prev, newData];
      }
      // Persist and set current goal
      persistGoalsList(updated);
      const newCurrent = newData.goal.id ?? null;
      if (newCurrent) setCurrentGoalId(newCurrent);
      return updated;
    });
    setPanelOpen(false);
    setSelectedTask(null);
    toast.success("Tạo mục tiêu thành công!");
  }, []);

  const REPLAN_KEYWORDS = ["bận", "busy", "không kịp", "chưa làm", "dời lịch"];

  const handleChatSend = useCallback((userMessage: string) => {
    const lower = userMessage.toLowerCase().trim();
    const isReschedule = REPLAN_KEYWORDS.some((kw) => lower.includes(kw));
    return {
      loadingText: isReschedule ? "AI is rescheduling..." : "AI analyzing...",
      promise: new Promise<{ aiResponse: string }>((resolve) => {
        setTimeout(() => {
          if (isReschedule) {
            setGoalData(SCENARIOS.replanned);
            toast.success("Kế hoạch đã được cập nhật!");
            resolve({ aiResponse: "Không sao, mình đã dời lịch học cho bạn. Hãy nghỉ ngơi nhé!" });
          } else {
            resolve({ aiResponse: "Đã rõ, tôi đã cập nhật lại lộ trình cho bạn." });
          }
        }, 2000);
      }),
    };
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPanelMode("chat");
        setPanelOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden relative">
      <LeftSidebar onNewGoal={() => setShowChoiceDialog(true)} onSelectGoal={(id) => setCurrentGoalId(id)} />

      <MainCanvas
        data={currentGoalData ?? goalData}
        selectedTaskId={selectedTask?.id ?? null}
        onSelectTask={handleSelectTask}
        onChatTask={handleChatTask}
        onChangeTaskStatus={handleChangeTaskStatus}
        onToggleTask={handleToggleTask}
        onUpdateMetrics={handleUpdateMetrics}
        onUpdateGoal={(updates) => {
          // Bridge to multi-goal store if available
          if (currentGoalId && goalsList.length > 0) {
            setGoalsList((prev) => {
              const updated = prev.map((g) => {
                if (g.goal.id === currentGoalId) {
                  return { ...g, goal: { ...g.goal, ...updates } };
                }
                return g;
              });
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            setGoalData({
              ...goalData,
              goal: { ...goalData.goal, ...updates }
            });
          }
        }}
        onUpdatePhase={(phaseId, updates) => {
          if (currentGoalId && goalsList.length > 0) {
            setGoalsList((prev) => {
              const updated = prev.map((g) => {
                if (g.goal.id === currentGoalId) {
                  return {
                    ...g,
                    roadmap: g.roadmap.map((p) => (p.id === phaseId || p.phase_name === phaseId) ? { ...p, ...updates } : p)
                  };
                }
                return g;
              });
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            setGoalData({
              ...goalData,
              roadmap: goalData.roadmap.map(p => (
                (p.id === phaseId || p.phase_name === phaseId) ? { ...p, ...updates } : p
              ))
            });
          }
        }}
        onDeletePhase={(phaseId) => {
          if (currentGoalId && goalsList.length > 0) {
            setGoalsList((prev) => {
              const updated = prev.map((g) => ({
                ...g,
                roadmap: g.roadmap.filter(p => p.id !== phaseId && p.phase_name !== phaseId)
              }));
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            setGoalData({
              ...goalData,
              roadmap: goalData.roadmap.filter(p => p.id !== phaseId && p.phase_name !== phaseId)
            });
          }
        }}
        onUpdateTask={(taskId, updates) => {
          if (currentGoalId && goalsList.length > 0) {
            setGoalsList((prev) => {
              const updated = prev.map((g) => ({
                ...g,
                roadmap: g.roadmap.map(p => ({
                  ...p,
                  tasks: p.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
                }))
              }));
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            setGoalData({
              ...goalData,
              roadmap: goalData.roadmap.map(p => ({
                ...p,
                tasks: p.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
              }))
            });
          }
        }}
        onDeleteTask={(phaseId, taskId) => {
          if (currentGoalId && goalsList.length > 0) {
            setGoalsList((prev) => {
              const updated = prev.map((g) => ({
                ...g,
                roadmap: g.roadmap.map(p => (p.id === phaseId || p.phase_name === phaseId) ? { ...p, tasks: p.tasks.filter(t => t.id !== taskId) } : p)
              }));
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            setGoalData({
              ...goalData,
              roadmap: goalData.roadmap.map(p => ({
                ...p,
                tasks: p.tasks.filter(t => t.id !== taskId)
              }))
            });
          }
        }}
        onAddTask={(phaseId) => {
          if (currentGoalId && goalsList.length > 0) {
            const newTask: Task = { id: `task-${Date.now()}`, title: "", type: "document", status: "pending", duration: "60m" } as Task;
            setGoalsList((prev) => {
              const updated = prev.map((g) => ({
                ...g,
                roadmap: g.roadmap.map(p => (p.id === phaseId || p.phase_name === phaseId) ? { ...p, tasks: [...p.tasks, newTask] } : p)
              }));
              persistGoalsList(updated);
              return updated;
            });
          } else if (goalData) {
            const newTask: Task = { id: `task-${Date.now()}`, title: "", type: "document", status: "pending", duration: "60m" } as Task;
            setGoalData((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                roadmap: prev.roadmap.map(p => (p.id === phaseId || p.phase_name === phaseId) ? { ...p, tasks: [...p.tasks, newTask] } : p)
              };
            });
          }
        }}
        onOpenJourney={() => setShowJourneyModal(true)} 
      />

      {panelOpen && (
        <RightPanel
          mode={panelMode}
          task={selectedTask}
          goalData={goalData}
          onClose={() => setPanelOpen(false)}
          onSwitchToChat={() => setPanelMode("chat")}
          onChatSend={handleChatSend}
        />
      )}

      {!panelOpen && (
        <button
          onClick={() => { setPanelMode("chat"); setPanelOpen(true); }}
          className="fixed bottom-6 right-6 flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg transition-opacity hover:opacity-80"
        >
          <MessageSquare size={16} /> Check-in
        </button>
      )}

      {showChoiceDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-background w-full max-w-md rounded-xl shadow-2xl p-6 relative">
            <button onClick={() => setShowChoiceDialog(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold mb-2 text-center">Tạo Mục Tiêu Mới</h2>
            <p className="text-muted-foreground text-center mb-6">Bạn muốn bắt đầu như thế nào?</p>
            
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => { setShowChoiceDialog(false); setShowAiDialog(true); }}
                className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-primary/20 bg-primary/5 hover:border-primary hover:bg-primary/10 transition-all group"
              >
                <div className="p-3 bg-primary rounded-full text-primary-foreground group-hover:scale-110 transition-transform"><Wand2 size={24}/></div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">Dùng Trợ Lý AI</h3>
                  <p className="text-sm text-muted-foreground">Chỉ cần nhập prompt, AI sẽ tự động phân tích và lên lộ trình chi tiết.</p>
                </div>
              </button>

              <button 
                onClick={() => { setShowChoiceDialog(false); setShowManualDialog(true); }}
                className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-border hover:border-foreground hover:bg-muted/50 transition-all group"
              >
                <div className="p-3 bg-muted rounded-full text-foreground group-hover:scale-110 transition-transform"><PenTool size={24}/></div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">Tự Xây Dựng (Manual)</h3>
                  <p className="text-sm text-muted-foreground">Tự tay thiết lập số liệu, chặng đường và hệ số điểm nỗ lực.</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      <NewGoalDialog open={showAiDialog} onClose={() => setShowAiDialog(false)} onGenerate={handleGenerateAI} />
      <NotionStyleBuilderDialog open={showManualDialog} onClose={() => setShowManualDialog(false)} onSave={handleSaveManual} />

      {showJourneyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-background w-full max-w-lg rounded-xl shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setShowJourneyModal(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold mb-2">Your Learning Journey</h2>
            <p className="text-muted-foreground mb-6">Here is a quick summary of your projected performance.</p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <Trophy className="text-primary w-8 h-8" />
                <div>
                  <h3 className="font-semibold">Estimated Score</h3>
                  <p className="text-sm text-muted-foreground">Band 7.5 expected by Feb 2025</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border bg-card">
                  <Target className="w-5 h-5 mb-2 text-blue-500" />
                  <p className="font-medium">Total Tasks</p>
                  <p className="text-2xl font-bold">{goalData?.roadmap.flatMap(p => p.tasks).length || 0}</p>
                </div>
                <div className="p-4 rounded-lg border bg-card">
                  <Clock className="w-5 h-5 mb-2 text-orange-500" />
                  <p className="font-medium">Milestones</p>
                  <p className="text-2xl font-bold">{goalData?.roadmap.length || 0} Phases</p>
                </div>
              </div>
            </div>
            <button onClick={() => setShowJourneyModal(false)} className="w-full mt-6 bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90">
              Continue Learning
            </button>
          </div>
        </div>
      )}

      {scoreDialogOpen && pendingMockTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-background w-full max-w-sm rounded-xl shadow-2xl p-6 relative">
            <button onClick={() => setScoreDialogOpen(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"><X size={20} /></button>
            <div className="flex items-center gap-2 text-orange-600 mb-2">
              <AlertCircle size={24} />
              <h2 className="text-xl font-bold">Hoàn thành Mock Test</h2>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">Bạn đang đánh dấu hoàn thành bài: <strong>{pendingMockTask.title}</strong></p>

            {pendingMockTask.externalLink && (
              <a href={pendingMockTask.externalLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg mb-4 hover:underline">
                <LinkIcon size={16} /> Bấm vào đây để làm bài Test
              </a>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Điểm số bạn đạt được là bao nhiêu?</label>
              <input type="number" step="0.5" value={mockScore} onChange={(e) => setMockScore(e.target.value)} className="w-full text-lg rounded-md border border-input px-3 py-2 text-center font-bold focus:outline-none focus:ring-2 focus:ring-primary" placeholder="VD: 6.5" autoFocus />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setScoreDialogOpen(false)} className="flex-1 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors">Để sau</button>
              <button onClick={handleSaveMockScore} className="flex-1 bg-primary text-primary-foreground py-2 rounded-md font-medium text-sm hover:opacity-90 transition-opacity">Lưu Điểm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
