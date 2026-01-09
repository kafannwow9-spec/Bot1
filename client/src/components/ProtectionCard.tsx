import { Switch } from "@/components/ui/switch";
import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProtectionCardProps {
  title: string;
  description: string;
  isEnabled: boolean;
  onToggle: (checked: boolean) => void;
  isLoading?: boolean;
  type: "antiLink" | "antiNuke" | "antiSwear";
}

const ICONS = {
  antiLink: Shield,
  antiNuke: ShieldAlert,
  antiSwear: ShieldCheck,
};

const COLORS = {
  antiLink: "text-blue-400 bg-blue-500/10",
  antiNuke: "text-red-400 bg-red-500/10",
  antiSwear: "text-green-400 bg-green-500/10",
};

export function ProtectionCard({ 
  title, 
  description, 
  isEnabled, 
  onToggle, 
  isLoading,
  type 
}: ProtectionCardProps) {
  const Icon = ICONS[type];
  const colorClass = COLORS[type];

  return (
    <div className={cn(
      "glass-panel p-6 rounded-xl transition-all duration-300",
      isEnabled ? "border-primary/20 shadow-lg shadow-primary/5" : "opacity-90"
    )}>
      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          <div className={cn("p-3 rounded-lg", colorClass)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
            <p className="text-sm text-gray-400 leading-relaxed max-w-[250px]">
              {description}
            </p>
          </div>
        </div>
        <Switch 
          checked={isEnabled}
          onCheckedChange={onToggle}
          disabled={isLoading}
          className="data-[state=checked]:bg-green-500"
        />
      </div>
      
      <div className="mt-6 flex items-center gap-2 text-xs font-medium">
        <div className={cn(
          "w-2 h-2 rounded-full animate-pulse",
          isEnabled ? "bg-green-500" : "bg-gray-500"
        )} />
        <span className={isEnabled ? "text-green-400" : "text-gray-500"}>
          {isEnabled ? "System Active" : "Protection Disabled"}
        </span>
      </div>
    </div>
  );
}
