import { useLogs } from "@/hooks/use-logs";
import { Sidebar } from "@/components/Sidebar";
import { format } from "date-fns";
import { Loader2, ShieldBan, UserMinus, Clock, AlertTriangle, PenTool } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const DEMO_GUILD_ID = "demo-guild";

const ACTION_CONFIG = {
  "Ban": { icon: ShieldBan, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
  "Kick": { icon: UserMinus, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  "Timeout": { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  "Warn": { icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/20" },
  "Nick": { icon: PenTool, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
};

export default function Logs() {
  const { data: logs, isLoading } = useLogs(DEMO_GUILD_ID);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#313338] text-primary">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#313338]">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-display font-bold text-white">Moderation Logs</h1>
            <p className="text-gray-400">Audit trail of all moderation actions taken by the bot or staff.</p>
          </header>

          <div className="bg-[#2B2D31] rounded-xl border border-[#1F2023] overflow-hidden shadow-xl">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-[#1F2023] bg-[#232428] text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <div className="col-span-2">Action</div>
              <div className="col-span-3">User</div>
              <div className="col-span-3">Moderator</div>
              <div className="col-span-2">Reason</div>
              <div className="col-span-2 text-right">Date</div>
            </div>

            {/* Logs List */}
            <div className="divide-y divide-[#1F2023]">
              {!logs || logs.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <ShieldBan className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No moderation logs found for this server.</p>
                </div>
              ) : (
                logs.map((log, index) => {
                  const config = ACTION_CONFIG[log.action as keyof typeof ACTION_CONFIG] || ACTION_CONFIG["Warn"];
                  const Icon = config.icon;

                  return (
                    <motion.div 
                      key={log.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-[#35373C] transition-colors text-sm group"
                    >
                      <div className="col-span-2 flex items-center gap-2">
                        <div className={cn("p-1.5 rounded-md", config.bg, config.color)}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className={cn("font-semibold", config.color)}>{log.action}</span>
                      </div>
                      
                      <div className="col-span-3 font-medium text-white font-mono">
                        {log.targetUser}
                      </div>
                      
                      <div className="col-span-3 text-gray-300 flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full bg-primary/50"></div>
                         {log.moderator}
                      </div>
                      
                      <div className="col-span-2 text-gray-400 truncate" title={log.reason || "No reason provided"}>
                        {log.reason || <span className="italic opacity-50">No reason</span>}
                      </div>
                      
                      <div className="col-span-2 text-right text-gray-500 font-mono text-xs">
                        {log.createdAt && format(new Date(log.createdAt), "MMM d, yyyy HH:mm")}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
