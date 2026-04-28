import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { leads as initialLeads, formatBRL, Lead } from "@/lib/mock-data";

export const Route = createFileRoute("/pipeline")({
  head: () => ({ meta: [{ title: "Pipeline — LocaPro" }] }),
  component: Pipeline,
});

const etapas: { id: Lead["etapa"]; label: string; color: string }[] = [
  { id: "lead", label: "Lead", color: "border-t-muted-foreground" },
  { id: "orcamento", label: "Orçamento Enviado", color: "border-t-primary" },
  { id: "negociacao", label: "Em Negociação", color: "border-t-warning" },
  { id: "fechado", label: "Fechado", color: "border-t-success" },
  { id: "perdido", label: "Perdido", color: "border-t-destructive" },
];

function Pipeline() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [drag, setDrag] = useState<string | null>(null);

  const onDrop = (etapa: Lead["etapa"]) => {
    if (!drag) return;
    setLeads((ls) => ls.map((l) => (l.id === drag ? { ...l, etapa } : l)));
    setDrag(null);
  };

  return (
    <AppLayout title="Pipeline de Vendas">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
        {etapas.map((e) => {
          const items = leads.filter((l) => l.etapa === e.id);
          const total = items.reduce((s, i) => s + i.valor, 0);
          return (
            <div
              key={e.id}
              onDragOver={(ev) => ev.preventDefault()}
              onDrop={() => onDrop(e.id)}
              className={`bg-card/50 rounded-xl border-t-4 ${e.color} p-3 min-h-[400px]`}
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <div>
                  <h3 className="text-sm font-semibold">{e.label}</h3>
                  <p className="text-xs text-muted-foreground">
                    {items.length} · {formatBRL(total)}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {items.map((l) => (
                  <Card
                    key={l.id}
                    draggable
                    onDragStart={() => setDrag(l.id)}
                    className="p-3 bg-card shadow-elegant cursor-grab active:cursor-grabbing hover:shadow-elevated transition-all"
                  >
                    <p className="font-medium text-sm">{l.cliente}</p>
                    <p className="text-sm text-primary font-semibold mt-1">{formatBRL(l.valor)}</p>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
