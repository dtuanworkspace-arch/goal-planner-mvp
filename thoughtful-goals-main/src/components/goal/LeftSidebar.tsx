import { Home, Target, Archive, Plus } from "lucide-react";

interface LeftSidebarProps {
  onNewGoal: () => void;
}

const navItems = [
  { label: "Home", icon: Home, active: true },
  { label: "My Goals", icon: Target, active: false },
  { label: "Archives", icon: Archive, active: false },
];

const LeftSidebar = ({ onNewGoal }: LeftSidebarProps) => {
  return (
    <aside className="flex h-screen w-60 flex-shrink-0 flex-col border-r border-border bg-card px-3 py-5">
      <button
        onClick={onNewGoal}
        className="mb-6 flex w-full items-center gap-2 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80"
      >
        <Plus size={16} />
        New Goal
      </button>

      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
              item.active
                ? "bg-accent font-medium text-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
            }`}
          >
            <item.icon size={16} strokeWidth={1.8} />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default LeftSidebar;
