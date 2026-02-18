import { useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";

interface NewGoalDialogProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (title: string, description: string) => void;
}

const NewGoalDialog = ({ open, onClose, onGenerate }: NewGoalDialogProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleGenerate = () => {
    if (!title.trim()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onGenerate(title, description);
      setTitle("");
      setDescription("");
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20">
      <div className="relative w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-lg">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X size={16} />
        </button>

        <h2 className="text-lg font-semibold">Create a New Goal</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe your goal and our AI will build a roadmap for you.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Goal Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='e.g., "Learn Guitar Basics"'
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Any extra details or constraints..."
              rows={3}
              className="mt-1 w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!title.trim() || loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              AI is researching...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Generate Plan
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default NewGoalDialog;
