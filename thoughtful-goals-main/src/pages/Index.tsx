import { useState, useEffect, useCallback } from "react";
import { MessageSquare } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { type GoalData, type Metric, type Task } from "@/data/mock-data";
import { SCENARIOS } from "@/data/mockScenarios";
import LeftSidebar from "@/components/goal/LeftSidebar";
import MainCanvas from "@/components/goal/MainCanvas";
import RightPanel from "@/components/goal/RightPanel";
import NewGoalDialog from "@/components/goal/NewGoalDialog";

type PanelMode = "detail" | "chat";

const Index = () => {
  const [goalData, setGoalData] = useState<GoalData | null>(SCENARIOS.initial);
  const [showDialog, setShowDialog] = useState(false);

  // Right panel state
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelMode, setPanelMode] = useState<PanelMode>("detail");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Task click → open detail panel
  const handleSelectTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setPanelMode("detail");
    setPanelOpen(true);
  }, []);

  // Chat with AI about a task
  const handleChatTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setPanelMode("chat");
    setPanelOpen(true);
  }, []);

  // Toggle task done/todo — auto-update progress & first metric
  const handleToggleTask = useCallback((taskId: string) => {
    setGoalData((prev) => {
      if (!prev) return prev;
      const task = prev.roadmap.flatMap((p) => p.tasks).find((t) => t.id === taskId);
      const wasDone = task?.status === "done";
      const markingDone = !wasDone;

      const updatedRoadmap = prev.roadmap.map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: t.status === "done" ? ("todo" as const) : ("done" as const) }
            : t
        ),
      }));

      let doneCount = 0;
      let totalCount = 0;
      updatedRoadmap.forEach((p) =>
        p.tasks.forEach((t) => {
          totalCount++;
          if (t.status === "done") doneCount++;
        })
      );
      const newProgress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : prev.goal.progress;

      const newMetrics = [...prev.goal.metrics];
      if (newMetrics.length > 0) {
        const delta = markingDone ? 0.1 : -0.1;
        newMetrics[0] = {
          ...newMetrics[0],
          current: Math.max(0, Math.min(newMetrics[0].target, newMetrics[0].current + delta)),
        };
      }

      return {
        ...prev,
        roadmap: updatedRoadmap,
        goal: { ...prev.goal, progress: newProgress, metrics: newMetrics },
      };
    });
  }, []);

  // Update metrics (from GoalHeader edit)
  const handleUpdateMetrics = useCallback((metrics: Metric[]) => {
    setGoalData((prev) => {
      if (!prev) return prev;
      return { ...prev, goal: { ...prev.goal, metrics } };
    });
  }, []);

  // Generate new goal — Fake AI: Dialog shows 3s loading, then we apply SCENARIOS.generated
  const handleGenerate = useCallback(() => {
    setGoalData(SCENARIOS.generated);
    setShowDialog(false);
    setPanelOpen(false);
    setSelectedTask(null);
    toast.success("Kế hoạch đã được tạo!", {
      description: "AI đã hoàn thành nghiên cứu và xây dựng lộ trình cho bạn.",
    });
  }, []);

  const REPLAN_KEYWORDS = ["bận", "busy", "không kịp", "chưa làm", "dời lịch"];

  // Smart re-plan: detect keywords → "AI is rescheduling..." → replan + custom response
  const handleChatSend = useCallback((userMessage: string) => {
      const lower = userMessage.toLowerCase().trim();
      const isReschedule = REPLAN_KEYWORDS.some((kw) => lower.includes(kw));
      return {
        loadingText: isReschedule ? "AI is rescheduling..." : "AI analyzing...",
        promise: new Promise<{ aiResponse: string }>((resolve) => {
          setTimeout(() => {
            if (isReschedule) {
              setGoalData(SCENARIOS.replanned);
              toast.success("Kế hoạch đã được cập nhật!", {
                description: "AI đã điều chỉnh theo yêu cầu của bạn.",
              });
              resolve({
                aiResponse:
                  "Không sao, mình đã dời lịch học Reading sang ngày kia cho bạn. Hãy nghỉ ngơi nhé!",
              });
            } else {
              resolve({
                aiResponse: "Đã rõ, tôi đã cập nhật lại lộ trình cho bạn.",
              });
            }
          }, 2000);
        }),
      };
    }, []);

  // Cmd+K shortcut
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
    <div className="flex h-screen w-full overflow-hidden">
      <LeftSidebar onNewGoal={() => setShowDialog(true)} />

      <MainCanvas
        data={goalData}
        selectedTaskId={selectedTask?.id ?? null}
        onSelectTask={handleSelectTask}
        onChatTask={handleChatTask}
        onToggleTask={handleToggleTask}
        onUpdateMetrics={handleUpdateMetrics}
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

      {/* Floating check-in button */}
      {!panelOpen && (
        <button
          onClick={() => {
            setPanelMode("chat");
            setPanelOpen(true);
          }}
          className="fixed bottom-6 right-6 flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg transition-opacity hover:opacity-80"
        >
          <MessageSquare size={16} />
          Check-in
        </button>
      )}

      <NewGoalDialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        onGenerate={handleGenerate}
      />
    </div>
  );
};

export default Index;
