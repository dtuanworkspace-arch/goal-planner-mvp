import { useState } from "react";
import { X, MessageSquare, ExternalLink, Send, Loader2, Paperclip, Mic } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import type { GoalData, Task } from "@/data/mock-data";

interface RightPanelProps {
  mode: "detail" | "chat";
  task: Task | null;
  goalData: GoalData | null;
  onClose: () => void;
  onSwitchToChat: () => void;
  onChatSend?: (userMessage: string) => {
    loadingText: string;
    promise: Promise<{ aiResponse: string }>;
  };
}

const RightPanel = ({ mode, task, onClose, onSwitchToChat, goalData, onChatSend }: RightPanelProps) => {
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("AI analyzing...");
  const [voiceListening, setVoiceListening] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hi! I'm your AI Coach. Share your progress or ask me anything about your goals.",
    },
  ]);

  const handleAttach = () => {
    toast.success("Đã tải lên ảnh screenshot.png");
    setChatInput((prev) => (prev ? `${prev} [Đã gửi 1 ảnh]` : "[Đã gửi 1 ảnh]"));
  };

  const handleVoice = () => {
    setVoiceListening(true);
    setTimeout(() => {
      setVoiceListening(false);
      setChatInput((prev) =>
        prev ? prev + " Hôm nay mình bận quá chưa làm kịp bài tập" : "Hôm nay mình bận quá chưa làm kịp bài tập"
      );
    }, 2000);
  };

  const handleSend = () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMessage = chatInput.trim();
    setChatInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setChatLoading(true);

    if (onChatSend) {
      const { loadingText: text, promise } = onChatSend(userMessage);
      setLoadingText(text);
      promise.then(({ aiResponse }) => {
        setChatLoading(false);
        setMessages((prev) => [...prev, { role: "ai", text: aiResponse }]);
      });
    } else {
      setLoadingText("AI analyzing...");
      setTimeout(() => {
        setChatLoading(false);
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: "Đã rõ, tôi đã cập nhật lại lộ trình cho bạn." },
        ]);
      }, 2000);
    }
  };

  return (
    <aside className="flex h-screen w-80 flex-shrink-0 flex-col border-l border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-sm font-semibold">
          {mode === "detail" ? "Task Details" : "AI Coach"}
        </span>
        <button
          onClick={onClose}
          className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X size={16} />
        </button>
      </div>

      {/* Detail Mode */}
      {mode === "detail" && task && (
        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
          <h3 className="text-base font-semibold leading-snug">{task.title}</h3>

          <div className="mt-3 flex items-center gap-3">
            <span
              className={`rounded-sm px-2 py-0.5 text-[11px] font-medium ${
                task.status === "done"
                  ? "bg-accent text-muted-foreground"
                  : "bg-accent text-foreground"
              }`}
            >
              {task.status === "done" ? "Completed" : "To Do"}
            </span>
            <span className="text-xs text-muted-foreground">{task.date}</span>
          </div>

          {task.description && (
            <div className="mt-5">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Description
              </span>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {task.description}
              </p>
            </div>
          )}

          {task.resources && task.resources.length > 0 && (
            <div className="mt-5">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Resources
              </span>
              <div className="mt-1.5 flex flex-col gap-1">
                {task.resources.map((r) => (
                  <a
                    key={r.title}
                    href={r.url}
                    className="flex items-center gap-1.5 text-sm text-foreground underline-offset-2 hover:underline"
                  >
                    <ExternalLink size={12} />
                    {r.title}
                  </a>
                ))}
              </div>
            </div>
          )}

          {task.tags && task.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm bg-accent px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={onSwitchToChat}
            className="mt-auto flex items-center gap-2 self-start rounded-md border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <MessageSquare size={14} />
            Chat about this task
          </button>
        </div>
      )}

      {/* Chat Mode */}
      {mode === "chat" && (
        <div className="flex flex-1 flex-col">
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[90%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "ml-auto bg-foreground text-background"
                    : "bg-accent text-foreground"
                }`}
              >
                {msg.text}
              </div>
            ))}
            {chatLoading && (
              <div className="max-w-[90%] flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm text-muted-foreground">
                <Loader2 size={14} className="animate-spin shrink-0" />
                {loadingText}
              </div>
            )}
          </div>

          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleAttach}
                disabled={chatLoading}
                className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-60"
                title="Đính kèm ảnh"
              >
                <Paperclip size={16} />
              </button>
              <button
                onClick={handleVoice}
                disabled={chatLoading || voiceListening}
                className={`rounded p-1.5 transition-colors disabled:opacity-60 ${
                  voiceListening
                    ? "bg-destructive/20 text-destructive"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
                title="Nhập bằng giọng nói"
              >
                {voiceListening ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Mic size={16} />
                )}
              </button>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder={voiceListening ? "Listening..." : "Share an update..."}
                disabled={chatLoading || voiceListening}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-60"
              />
              <button
                onClick={handleSend}
                disabled={chatLoading}
                className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-60"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default RightPanel;
