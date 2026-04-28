import { cn } from "@/lib/utils";

const map: Record<string, { label: string; className: string }> = {
  ativa: { label: "Ativa", className: "bg-success/15 text-success border-success/20" },
  finalizada: { label: "Finalizada", className: "bg-muted text-muted-foreground border-border" },
  atrasada: {
    label: "Atrasada",
    className: "bg-destructive/15 text-destructive border-destructive/20",
  },
  disponivel: { label: "Disponível", className: "bg-success/15 text-success border-success/20" },
  alugado: { label: "Alugado", className: "bg-primary/15 text-primary border-primary/20" },
  manutencao: {
    label: "Manutenção",
    className: "bg-warning/20 text-warning-foreground border-warning/30",
  },
  ativo: { label: "Ativo", className: "bg-success/15 text-success border-success/20" },
  inativo: { label: "Inativo", className: "bg-muted text-muted-foreground border-border" },
  recorrente: { label: "Recorrente", className: "bg-primary/15 text-primary border-primary/20" },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = map[status] ?? { label: status || "Desconhecido", className: "" };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
