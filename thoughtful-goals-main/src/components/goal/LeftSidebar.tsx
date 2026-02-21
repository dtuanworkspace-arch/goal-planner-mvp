import { useState } from "react";
import { Home, Target, Archive, Plus, FolderOpen } from "lucide-react";

interface LeftSidebarProps {
  onNewGoal: () => void;
}

const LeftSidebar = ({ onNewGoal }: LeftSidebarProps) => {
  // Biến state để nhớ xem người dùng đang ở tab nào (mặc định là Home)
  const [activeTab, setActiveTab] = useState("Home");

  const navItems = [
    { label: "Home", icon: Home },
    { label: "My Goals", icon: Target },
    { label: "Archives", icon: Archive },
  ];

  return (
    <>
      <aside className="flex h-screen w-60 flex-shrink-0 flex-col border-r border-border bg-card px-3 py-5 relative z-20">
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
              onClick={() => setActiveTab(item.label)}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                activeTab === item.label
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

      {/* YÊU CẦU 4: MÀN HÌNH TRỐNG CHO TAB "MY GOALS" */}
      {activeTab === "My Goals" && (
        <div className="fixed inset-y-0 right-0 left-60 z-10 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-4">
            <Target size={32} className="text-primary" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Chưa có mục tiêu nào được lưu</h2>
          <p className="text-muted-foreground text-center max-w-sm mb-6">
            Bạn chưa có mục tiêu nào trong danh sách. Hãy tạo một mục tiêu mới để AI giúp bạn lập kế hoạch nhé!
          </p>
          <button
            onClick={() => {
              setActiveTab("Home"); // Quay về Home
              onNewGoal();          // Mở form tạo mới
            }}
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus size={16} />
            Tạo Mục Tiêu Ngay
          </button>
        </div>
      )}

      {/* YÊU CẦU 4: MÀN HÌNH TRỐNG CHO TAB "ARCHIVES" */}
      {activeTab === "Archives" && (
        <div className="fixed inset-y-0 right-0 left-60 z-10 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
            <FolderOpen size={32} className="text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Kho lưu trữ trống</h2>
          <p className="text-muted-foreground text-center max-w-sm mb-6">
            Những mục tiêu đã hoàn thành hoặc bị xóa sẽ nằm ở đây. Hiện tại chưa có gì cả.
          </p>
          <button
            onClick={() => setActiveTab("Home")}
            className="text-primary font-medium hover:underline underline-offset-4"
          >
            Quay lại trang chủ
          </button>
        </div>
      )}
    </>
  );
};

export default LeftSidebar;