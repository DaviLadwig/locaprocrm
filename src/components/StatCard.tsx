import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "primary",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  accent?: "primary" | "success" | "warning" | "destructive";
}) {
  const displayValue = typeof value === "number" ? value.toString() : (value ?? "0");
  const accentMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning-foreground",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <Card className="p-5 bg-gradient-card shadow-elegant hover:shadow-elevated transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight break-words">{displayValue}</p>
          {trend && <p className="mt-1 text-xs text-success">{trend}</p>}
        </div>
        <div
          className={cn(
            "h-11 w-11 shrink-0 rounded-xl flex items-center justify-center",
            accentMap[accent],
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
