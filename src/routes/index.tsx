import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { StatCard } from "@/components/StatCard";
import { Card } from "@/components/ui/card";
import {
  Package,
  Users,
  FileText,
  DollarSign,
  AlertTriangle,
  Clock,
  TrendingDown,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { faturamentoMensal, equipamentosMaisAlugados, formatBRL } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — LocaPro CRM" }] }),
  component: Dashboard,
});

function Dashboard() {
  const alerts = [
    {
      icon: Clock,
      color: "text-warning-foreground bg-warning/20",
      title: "3 devoluções nos próximos 2 dias",
      desc: "Construtora Alfa, Beta Construções, Gama Obras",
    },
    {
      icon: AlertTriangle,
      color: "text-destructive bg-destructive/10",
      title: "1 locação atrasada",
      desc: "Beta Construções — Gerador 5KVA",
    },
    {
      icon: TrendingDown,
      color: "text-muted-foreground bg-muted",
      title: "2 clientes inativos há 90+ dias",
      desc: "Sugestão: enviar contato de retomada",
    },
  ];

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Locações ativas"
            value="14"
            icon={FileText}
            trend="+3 esta semana"
            accent="primary"
          />
          <StatCard
            label="Equipamentos disponíveis"
            value="183"
            icon={Package}
            trend="64% do estoque"
            accent="success"
          />
          <StatCard
            label="Faturamento (mês)"
            value={formatBRL(54000)}
            icon={DollarSign}
            trend="+14,8% vs mês anterior"
            accent="success"
          />
          <StatCard
            label="Clientes ativos"
            value="42"
            icon={Users}
            trend="+5 novos"
            accent="primary"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2 p-5 bg-gradient-card shadow-elegant">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Faturamento</h3>
                <p className="text-sm text-muted-foreground">Últimos 6 meses</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={faturamentoMensal}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.55 0.18 258)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="oklch(0.55 0.18 258)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.92 0.01 250)",
                      fontSize: 13,
                    }}
                    formatter={(v: any) => formatBRL(Number(v))}
                  />
                  <Area
                    type="monotone"
                    dataKey="valor"
                    stroke="oklch(0.55 0.18 258)"
                    strokeWidth={2.5}
                    fill="url(#g1)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-card shadow-elegant">
            <h3 className="font-semibold mb-1">Mais alugados</h3>
            <p className="text-sm text-muted-foreground mb-4">Top 5 equipamentos</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equipamentosMaisAlugados} layout="vertical" margin={{ left: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="nome"
                    stroke="oklch(0.5 0.03 250)"
                    fontSize={12}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.92 0.01 250)",
                      fontSize: 13,
                    }}
                  />
                  <Bar dataKey="alugueis" fill="oklch(0.55 0.18 258)" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="p-5 bg-gradient-card shadow-elegant">
          <h3 className="font-semibold mb-4">Alertas e oportunidades</h3>
          <div className="space-y-3">
            {alerts.map((a, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg border bg-background/50 hover:bg-accent/30 transition-colors"
              >
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${a.color}`}
                >
                  <a.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
