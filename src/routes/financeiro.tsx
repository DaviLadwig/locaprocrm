import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { StatCard } from "@/components/StatCard";
import { Card } from "@/components/ui/card";
import { DollarSign, TrendingUp, AlertTriangle, Truck } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { faturamentoMensal, locacoes, formatBRL } from "@/lib/mock-data";

export const Route = createFileRoute("/financeiro")({
  head: () => ({ meta: [{ title: "Financeiro — LocaPro" }] }),
  component: Financeiro,
});

function Financeiro() {
  const totalMes = 54000;
  return (
    <AppLayout title="Financeiro">
      <div className="space-y-6">
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Faturamento (mês)"
            value={formatBRL(totalMes)}
            icon={DollarSign}
            accent="success"
          />
          <StatCard
            label="Faturamento (ano)"
            value={formatBRL(240000)}
            icon={TrendingUp}
            accent="primary"
          />
          <StatCard
            label="Multas pendentes"
            value={formatBRL(890)}
            icon={AlertTriangle}
            accent="warning"
          />
          <StatCard label="Frete (mês)" value={formatBRL(3200)} icon={Truck} accent="primary" />
        </div>

        <Card className="p-5 bg-gradient-card shadow-elegant">
          <h3 className="font-semibold mb-4">Faturamento mensal</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={faturamentoMensal}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.92 0.01 250)"
                  vertical={false}
                />
                <XAxis dataKey="mes" stroke="oklch(0.5 0.03 250)" fontSize={12} />
                <YAxis
                  stroke="oklch(0.5 0.03 250)"
                  fontSize={12}
                  tickFormatter={(v) => `R$${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.92 0.01 250)" }}
                  formatter={(v: any) => formatBRL(Number(v))}
                />
                <Bar dataKey="valor" fill="oklch(0.55 0.18 258)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-gradient-card shadow-elegant overflow-hidden">
          <div className="p-5 border-b">
            <h3 className="font-semibold">Lançamentos recentes</h3>
          </div>
          <div className="divide-y">
            {locacoes.map((l) => (
              <div key={l.id} className="flex items-center justify-between p-4 hover:bg-accent/30">
                <div>
                  <p className="text-sm font-medium">{l.cliente}</p>
                  <p className="text-xs text-muted-foreground">
                    {l.id} · {new Date(l.inicio).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <p className="text-sm font-semibold text-success">+ {formatBRL(l.valor)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
