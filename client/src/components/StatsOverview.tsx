import { Users, AlertTriangle, ShieldCheck, Activity } from "lucide-react";

const STATS = [
  { label: "Active Members", value: "1,234", icon: Users, color: "text-blue-400" },
  { label: "Warnings Issued", value: "85", icon: AlertTriangle, color: "text-yellow-400" },
  { label: "Protected Rooms", value: "24", icon: ShieldCheck, color: "text-green-400" },
  { label: "Uptime", value: "99.9%", icon: Activity, color: "text-purple-400" },
];

export function StatsOverview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {STATS.map((stat) => (
        <div key={stat.label} className="bg-[#2B2D31] border border-[#1F2023] p-5 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm font-medium">{stat.label}</span>
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
          </div>
          <div className="text-2xl font-bold text-white font-display">
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}
