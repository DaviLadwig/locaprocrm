import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  equipamentosMaisAlugados,
  faturamentoMensal,
  clientes,
  equipamentos,
  locacoes,
  formatBRL,
  type Cliente,
  type Equipamento,
  type Locacao,
} from "@/lib/mock-data";
import {
  Calendar,
  Download,
  Filter,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Users,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const Route = createFileRoute("/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — LocaPro" }] }),
  component: Relatorios,
});

type Periodo = "hoje" | "semana" | "mes" | "trimestre" | "ano" | "customizado";

const periodos: Record<Periodo, string> = {
  hoje: "Hoje",
  semana: "Esta semana",
  mes: "Este mês",
  trimestre: "Este trimestre",
  ano: "Este ano",
  customizado: "Customizado",
};

function Relatorios() {
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [filtroCliente, setFiltroCliente] = useState<string>("todos");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todos");
  const [gerandoPDF, setGerandoPDF] = useState(false);

  // Calcular datas do período selecionado
  const periodoDatas = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date();
    const fim = new Date();

    switch (periodo) {
      case "hoje":
        inicio.setHours(0, 0, 0, 0);
        fim.setHours(23, 59, 59, 999);
        break;
      case "semana":
        const diaSemana = hoje.getDay();
        inicio.setDate(hoje.getDate() - diaSemana);
        inicio.setHours(0, 0, 0, 0);
        fim.setDate(inicio.getDate() + 6);
        fim.setHours(23, 59, 59, 999);
        break;
      case "mes":
        inicio.setDate(1);
        inicio.setHours(0, 0, 0, 0);
        fim.setMonth(inicio.getMonth() + 1, 0);
        fim.setHours(23, 59, 59, 999);
        break;
      case "trimestre":
        const trimestreAtual = Math.floor(hoje.getMonth() / 3);
        inicio.setMonth(trimestreAtual * 3, 1);
        inicio.setHours(0, 0, 0, 0);
        fim.setMonth((trimestreAtual + 1) * 3, 0);
        fim.setHours(23, 59, 59, 999);
        break;
      case "ano":
        inicio.setMonth(0, 1);
        inicio.setHours(0, 0, 0, 0);
        fim.setMonth(11, 31);
        fim.setHours(23, 59, 59, 999);
        break;
    }

    return { inicio, fim };
  }, [periodo]);

  // Filtrar dados baseado no período e filtros
  const dadosFiltrados = useMemo(() => {
    const { inicio, fim } = periodoDatas;

    let locacoesFiltradas = locacoes.filter((l) => {
      const dataInicio = new Date(l.inicio);
      const dataFim = new Date(l.fim);
      return dataInicio <= fim && dataFim >= inicio;
    });

    if (filtroCliente !== "todos") {
      locacoesFiltradas = locacoesFiltradas.filter((l) => l.cliente === filtroCliente);
    }

    if (filtroCategoria !== "todos") {
      locacoesFiltradas = locacoesFiltradas.filter((l) =>
        l.equipamentos.some((eq) => {
          const equipamento = equipamentos.find((e) => e.nome === eq.nome);
          return equipamento?.categoria === filtroCategoria;
        })
      );
    }

    return locacoesFiltradas;
  }, [periodoDatas, filtroCliente, filtroCategoria]);

  // Calcular KPIs
  const kpis = useMemo(() => {
    const receitaTotal = dadosFiltrados.reduce((sum, l) => sum + l.valor, 0);
    const locacoesAtivas = dadosFiltrados.filter((l) => l.status === "ativa").length;
    const locacoesAtrasadas = dadosFiltrados.filter((l) => l.status === "atrasada").length;
    const valorAtrasado = dadosFiltrados
      .filter((l) => l.status === "atrasada")
      .reduce((sum, l) => sum + l.valor, 0);

    const equipamentosAlugados = dadosFiltrados.reduce((sum, l) =>
      sum + l.equipamentos.reduce((eqSum, eq) => eqSum + eq.qtd, 0), 0
    );

    const totalEquipamentos = equipamentos.reduce((sum, e) => sum + e.quantidade, 0);
    const taxaOcupacao = totalEquipamentos > 0 ? (equipamentosAlugados / totalEquipamentos) * 100 : 0;

    return {
      receitaTotal,
      locacoesAtivas,
      locacoesAtrasadas,
      valorAtrasado,
      equipamentosAlugados,
      taxaOcupacao,
    };
  }, [dadosFiltrados]);

  // Dados para gráficos
  const dadosGraficoReceita = useMemo(() => {
    const receitaPorDia = new Map<string, number>();

    dadosFiltrados.forEach((l) => {
      const data = new Date(l.inicio).toLocaleDateString("pt-BR");
      receitaPorDia.set(data, (receitaPorDia.get(data) || 0) + l.valor);
    });

    return Array.from(receitaPorDia.entries()).map(([data, valor]) => ({
      data,
      valor,
    }));
  }, [dadosFiltrados]);

  const dadosGraficoStatus = useMemo(() => {
    const statusCount = dadosFiltrados.reduce((acc, l) => {
      acc[l.status] = (acc[l.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(statusCount).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count,
      fill: status === "ativa" ? "#10b981" : status === "atrasada" ? "#ef4444" : "#6b7280",
    }));
  }, [dadosFiltrados]);

  // Gerar PDF
  const gerarPDF = useCallback(async () => {
    setGerandoPDF(true);
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Título
      pdf.setFontSize(20);
      pdf.text("Relatório LocaPro", pageWidth / 2, 20, { align: "center" });

      // Período
      pdf.setFontSize(12);
      pdf.text(`Período: ${periodos[periodo]}`, 20, 35);

      // Data de geração
      pdf.text(`Gerado em: ${new Date().toLocaleDateString("pt-BR")}`, 20, 45);

      // KPIs
      pdf.setFontSize(14);
      pdf.text("Resumo Executivo", 20, 65);

      pdf.setFontSize(10);
      let yPos = 75;
      pdf.text(`Receita Total: ${formatBRL(kpis.receitaTotal)}`, 20, yPos);
      pdf.text(`Locações Ativas: ${kpis.locacoesAtivas}`, 20, yPos + 8);
      pdf.text(`Locações Atrasadas: ${kpis.locacoesAtrasadas}`, 20, yPos + 16);
      pdf.text(`Valor em Atraso: ${formatBRL(kpis.valorAtrasado)}`, 20, yPos + 24);
      pdf.text(`Taxa de Ocupação: ${kpis.taxaOcupacao.toFixed(1)}%`, 20, yPos + 32);

      // Tabela de locações
      pdf.setFontSize(14);
      pdf.text("Locações do Período", 20, yPos + 50);

      pdf.setFontSize(8);
      let tableY = yPos + 60;
      pdf.text("Cliente", 20, tableY);
      pdf.text("Equipamentos", 80, tableY);
      pdf.text("Valor", 150, tableY);
      pdf.text("Status", 170, tableY);

      tableY += 5;
      pdf.line(20, tableY, pageWidth - 20, tableY);

      dadosFiltrados.slice(0, 15).forEach((l) => {
        tableY += 8;
        if (tableY > pageHeight - 20) {
          pdf.addPage();
          tableY = 20;
        }

        const equipamentosStr = l.equipamentos.map(eq => `${eq.qtd}×${eq.nome}`).join(", ");
        pdf.text(l.cliente.substring(0, 25), 20, tableY);
        pdf.text(equipamentosStr.substring(0, 50), 80, tableY);
        pdf.text(formatBRL(l.valor), 150, tableY);
        pdf.text(l.status, 170, tableY);
      });

      // Salvar
      pdf.save(`relatorio-locapro-${periodo}-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    } finally {
      setGerandoPDF(false);
    }
  }, [periodo, kpis, dadosFiltrados]);

  const categoriasUnicas = useMemo(() => {
    const categorias = new Set(equipamentos.map(e => e.categoria));
    return Array.from(categorias);
  }, []);

  return (
    <AppLayout title="Relatórios">
      <div className="space-y-6">
        {/* Controles */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={periodo} onValueChange={(value: Periodo) => setPeriodo(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(periodos).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filtroCliente} onValueChange={setFiltroCliente}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Cliente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os clientes</SelectItem>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.nome}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todas as categorias</SelectItem>
                  {categoriasUnicas.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={gerarPDF}
            disabled={gerandoPDF}
            className="bg-gradient-primary shadow-glow"
          >
            <Download className="h-4 w-4 mr-2" />
            {gerandoPDF ? "Gerando..." : "Baixar PDF"}
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Receita Total"
            value={formatBRL(kpis.receitaTotal)}
            icon={DollarSign}
            trend={kpis.receitaTotal > 0 ? "up" : "neutral"}
          />
          <StatCard
            label="Locações Ativas"
            value={kpis.locacoesAtivas.toString()}
            icon={CheckCircle}
            trend={kpis.locacoesAtivas > 0 ? "up" : "neutral"}
          />
          <StatCard
            label="Valor em Atraso"
            value={formatBRL(kpis.valorAtrasado)}
            icon={AlertTriangle}
            trend={kpis.valorAtrasado > 0 ? "down" : "neutral"}
          />
          <StatCard
            label="Taxa de Ocupação"
            value={`${kpis.taxaOcupacao.toFixed(1)}%`}
            icon={TrendingUp}
            trend={kpis.taxaOcupacao > 50 ? "up" : "down"}
          />
        </div>

        {/* Gráficos */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5 bg-gradient-card shadow-elegant">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Receita por Data
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dadosGraficoReceita}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.92 0.01 250)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="data"
                    stroke="oklch(0.5 0.03 250)"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    stroke="oklch(0.5 0.03 250)"
                    fontSize={12}
                    tickFormatter={(v) => formatBRL(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.92 0.01 250)",
                    }}
                    formatter={(v: any) => [formatBRL(Number(v)), "Receita"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="valor"
                    stroke="oklch(0.55 0.18 258)"
                    strokeWidth={3}
                    dot={{ r: 5, fill: "oklch(0.55 0.18 258)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-card shadow-elegant">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Package className="h-5 w-5" />
              Status das Locações
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dadosGraficoStatus}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    label={({ status, count }) => `${status}: ${count}`}
                  >
                    {dadosGraficoStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-card shadow-elegant">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Equipamentos Mais Alugados
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equipamentosMaisAlugados}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.92 0.01 250)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="nome"
                    stroke="oklch(0.5 0.03 250)"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis stroke="oklch(0.5 0.03 250)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.92 0.01 250)",
                    }}
                  />
                  <Bar
                    dataKey="alugueis"
                    fill="oklch(0.55 0.18 258)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-gradient-card shadow-elegant">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="h-5 w-5" />
              Top 5 Clientes
            </h3>
            <div className="space-y-3">
              {clientes
                .sort((a, b) => b.totalLocacoes - a.totalLocacoes)
                .slice(0, 5)
                .map((c, i) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-4 p-3 rounded-lg border bg-background/50"
                  >
                    <div className="h-9 w-9 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-bold shadow-glow">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{c.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.empresa ?? "Pessoa Física"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">{c.totalLocacoes}</p>
                      <p className="text-xs text-muted-foreground">locações</p>
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>

        {/* Resumo dos filtros aplicados */}
        {(filtroCliente !== "todos" || filtroCategoria !== "todos") && (
          <Card className="p-4 bg-gradient-card shadow-elegant">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filtros aplicados:</span>
              {filtroCliente !== "todos" && (
                <Badge variant="secondary">Cliente: {filtroCliente}</Badge>
              )}
              {filtroCategoria !== "todos" && (
                <Badge variant="secondary">Categoria: {filtroCategoria}</Badge>
              )}
              <span className="ml-auto">
                {dadosFiltrados.length} locações encontradas
              </span>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
