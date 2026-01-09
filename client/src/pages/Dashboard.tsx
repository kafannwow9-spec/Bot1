import { useSettings } from "@/hooks/use-settings";
import { ProtectionCard } from "@/components/ProtectionCard";
import { StatsOverview } from "@/components/StatsOverview";
import { Sidebar } from "@/components/Sidebar";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

// Using a mock guild ID for demonstration
const DEMO_GUILD_ID = "demo-guild";

export default function Dashboard() {
  const { settings, updateSettings } = useSettings(DEMO_GUILD_ID);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  if (settings.isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-primary">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  // Use optional chaining with default fallback in case settings not yet created
  const currentSettings = settings.data || {
    antiLink: false,
    antiNuke: false,
    antiSwear: false,
  };

  return (
    <div className="flex min-h-screen bg-[#313338]">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <motion.div 
          initial="hidden"
          animate="show"
          variants={container}
          className="max-w-7xl mx-auto space-y-8"
        >
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-display font-bold text-white">Dashboard Overview</h1>
            <p className="text-gray-400">Manage your server protections and view real-time statistics.</p>
          </div>

          <StatsOverview />

          <div>
            <h2 className="text-xl font-display font-bold text-white mb-6">Security Modules</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <motion.div variants={item}>
                <ProtectionCard
                  title="Anti-Link System"
                  description="Automatically deletes messages containing unauthorized links to prevent spam and malicious sites."
                  isEnabled={currentSettings.antiLink}
                  type="antiLink"
                  onToggle={(checked) => updateSettings.mutate({ antiLink: checked })}
                  isLoading={updateSettings.isPending}
                />
              </motion.div>

              <motion.div variants={item}>
                <ProtectionCard
                  title="Channel Protection"
                  description="Prevents unauthorized channel deletion and mass channel creation (Anti-Nuke)."
                  isEnabled={currentSettings.antiNuke}
                  type="antiNuke"
                  onToggle={(checked) => updateSettings.mutate({ antiNuke: checked })}
                  isLoading={updateSettings.isPending}
                />
              </motion.div>

              <motion.div variants={item}>
                <ProtectionCard
                  title="Profanity Filter"
                  description="Detects and removes offensive language from chat channels automatically."
                  isEnabled={currentSettings.antiSwear}
                  type="antiSwear"
                  onToggle={(checked) => updateSettings.mutate({ antiSwear: checked })}
                  isLoading={updateSettings.isPending}
                />
              </motion.div>
            </div>
          </div>

          {/* Activity Section Placeholder */}
          <div className="bg-[#2B2D31] rounded-xl p-6 border border-[#1F2023] mt-8">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Recent Server Activity</h3>
                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded">Live Feed</span>
             </div>
             
             <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-3 hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/5">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <p className="text-sm text-gray-300">
                      <span className="font-bold text-white">System</span> scanned 150 messages in <span className="text-primary">#general</span>
                    </p>
                    <span className="ml-auto text-xs text-gray-500">2m ago</span>
                  </div>
                ))}
             </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
