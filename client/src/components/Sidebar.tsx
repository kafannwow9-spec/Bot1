import { Link, useLocation } from "wouter";
import { LayoutDashboard, ShieldAlert, Settings, LogOut, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Moderation Logs", href: "/logs", icon: ShieldAlert },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-[#2B2D31] flex flex-col h-screen fixed left-0 top-0 border-r border-[#1F2023]">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/25">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-white">ModBot</h1>
          <p className="text-xs text-muted-foreground">v2.0.0 Online</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-[#3F4147] text-white shadow-md" 
                    : "text-gray-400 hover:bg-[#35373C] hover:text-gray-200"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-primary transition-colors")} />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-[#1F2023]">
        <button className="flex items-center gap-3 px-4 py-3 w-full rounded-md text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}
