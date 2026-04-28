export type Cliente = {
  id: string;
  nome: string;
  empresa?: string;
  telefone: string;
  documento: string;
  tipo: "ativo" | "inativo" | "recorrente";
  totalLocacoes: number;
  ultimaInteracao: string;
};

export type Equipamento = {
  id: string;
  nome: string;
  categoria: string;
  status: "disponivel" | "alugado" | "manutencao";
  valorDiario: number;
  quantidade: number;
};

export type Locacao = {
  id: string;
  cliente: string;
  equipamentos: { nome: string; qtd: number }[];
  inicio: string;
  fim: string;
  valor: number;
  status: "ativa" | "finalizada" | "atrasada";
};

export type Lead = {
  id: string;
  cliente: string;
  valor: number;
  etapa: "lead" | "orcamento" | "negociacao" | "fechado" | "perdido";
};

export const clientes: Cliente[] = [
  {
    id: "1",
    nome: "Construtora Alfa",
    empresa: "Alfa Engenharia",
    telefone: "(11) 98765-4321",
    documento: "12.345.678/0001-90",
    tipo: "recorrente",
    totalLocacoes: 24,
    ultimaInteracao: "Há 2 dias",
  },
  {
    id: "2",
    nome: "Beta Construções",
    empresa: "Beta Ltda",
    telefone: "(11) 98765-4322",
    documento: "23.456.789/0001-01",
    tipo: "ativo",
    totalLocacoes: 8,
    ultimaInteracao: "Há 1 semana",
  },
  {
    id: "3",
    nome: "Gama Obras",
    empresa: "Gama Construções",
    telefone: "(11) 98765-4323",
    documento: "34.567.890/0001-12",
    tipo: "recorrente",
    totalLocacoes: 15,
    ultimaInteracao: "Há 3 dias",
  },
  {
    id: "4",
    nome: "Reformas Express",
    telefone: "(11) 98765-4324",
    documento: "123.456.789-00",
    tipo: "ativo",
    totalLocacoes: 3,
    ultimaInteracao: "Há 5 dias",
  },
  {
    id: "5",
    nome: "Nova Era Construções",
    empresa: "Nova Era Ltda",
    telefone: "(11) 98765-4325",
    documento: "45.678.901/0001-23",
    tipo: "ativo",
    totalLocacoes: 6,
    ultimaInteracao: "Há 1 dia",
  },
];

export const equipamentos: Equipamento[] = [
  {
    id: "1",
    nome: "Betoneira 400L",
    categoria: "Concretagem",
    status: "disponivel",
    valorDiario: 80,
    quantidade: 5,
  },
  {
    id: "2",
    nome: "Andaime Tubular",
    categoria: "Andaimes",
    status: "disponivel",
    valorDiario: 25,
    quantidade: 50,
  },
  {
    id: "3",
    nome: "Gerador 5KVA",
    categoria: "Geradores",
    status: "disponivel",
    valorDiario: 150,
    quantidade: 3,
  },
  {
    id: "4",
    nome: "Compactador de Solo",
    categoria: "Compactação",
    status: "manutencao",
    valorDiario: 120,
    quantidade: 2,
  },
  {
    id: "5",
    nome: "Martelete Demolidor",
    categoria: "Ferramentas",
    status: "alugado",
    valorDiario: 60,
    quantidade: 8,
  },
  {
    id: "6",
    nome: "Placa Vibratória",
    categoria: "Compactação",
    status: "disponivel",
    valorDiario: 90,
    quantidade: 4,
  },
  {
    id: "7",
    nome: "Escora Metálica",
    categoria: "Escoramento",
    status: "disponivel",
    valorDiario: 8,
    quantidade: 200,
  },
  {
    id: "8",
    nome: "Serra Circular",
    categoria: "Ferramentas",
    status: "alugado",
    valorDiario: 45,
    quantidade: 6,
  },
];

export const locacoes: Locacao[] = [
  {
    id: "1",
    cliente: "Construtora Alfa",
    equipamentos: [
      { nome: "Betoneira 400L", qtd: 2 },
      { nome: "Andaime Tubular", qtd: 10 },
    ],
    inicio: "2026-04-01",
    fim: "2026-04-15",
    valor: 2500,
    status: "finalizada",
  },
  {
    id: "2",
    cliente: "Construtora Alfa",
    equipamentos: [
      { nome: "Gerador 5KVA", qtd: 1 },
      { nome: "Martelete Demolidor", qtd: 3 },
    ],
    inicio: "2026-04-10",
    fim: "2026-04-20",
    valor: 1800,
    status: "ativa",
  },
  {
    id: "3",
    cliente: "Beta Construções",
    equipamentos: [
      { nome: "Placa Vibratória", qtd: 2 },
      { nome: "Compactador de Solo", qtd: 1 },
    ],
    inicio: "2026-03-25",
    fim: "2026-04-05",
    valor: 3200,
    status: "atrasada",
  },
  {
    id: "4",
    cliente: "Gama Obras",
    equipamentos: [
      { nome: "Serra Circular", qtd: 4 },
      { nome: "Escora Metálica", qtd: 50 },
    ],
    inicio: "2026-04-05",
    fim: "2026-04-25",
    valor: 2100,
    status: "ativa",
  },
  {
    id: "5",
    cliente: "Construtora Alfa",
    equipamentos: [
      { nome: "Betoneira 400L", qtd: 1 },
      { nome: "Andaime Tubular", qtd: 5 },
    ],
    inicio: "2026-03-15",
    fim: "2026-03-30",
    valor: 1500,
    status: "finalizada",
  },
  {
    id: "6",
    cliente: "Reformas Express",
    equipamentos: [
      { nome: "Martelete Demolidor", qtd: 2 },
      { nome: "Serra Circular", qtd: 2 },
    ],
    inicio: "2026-04-08",
    fim: "2026-04-18",
    valor: 1200,
    status: "ativa",
  },
  {
    id: "7",
    cliente: "Nova Era Construções",
    equipamentos: [
      { nome: "Gerador 5KVA", qtd: 2 },
      { nome: "Placa Vibratória", qtd: 1 },
    ],
    inicio: "2026-03-20",
    fim: "2026-04-10",
    valor: 4100,
    status: "atrasada",
  },
  {
    id: "8",
    cliente: "Beta Construções",
    equipamentos: [
      { nome: "Escora Metálica", qtd: 30 },
      { nome: "Andaime Tubular", qtd: 8 },
    ],
    inicio: "2026-04-01",
    fim: "2026-04-30",
    valor: 2800,
    status: "ativa",
  },
];

export const leads: Lead[] = [
  { id: "1", cliente: "Nova Era Construções", valor: 4500, etapa: "lead" },
  { id: "2", cliente: "Construtora Alfa", valor: 8900, etapa: "orcamento" },
  { id: "3", cliente: "Reformas Express", valor: 2300, etapa: "orcamento" },
  { id: "4", cliente: "Beta Construções", valor: 12000, etapa: "negociacao" },
  { id: "5", cliente: "Gama Obras", valor: 6700, etapa: "fechado" },
  { id: "6", cliente: "Velha Guarda Ltda", valor: 3200, etapa: "perdido" },
];

export const faturamentoMensal = [
  { mes: "Nov", valor: 28000 },
  { mes: "Dez", valor: 32000 },
  { mes: "Jan", valor: 41000 },
  { mes: "Fev", valor: 38000 },
  { mes: "Mar", valor: 47000 },
  { mes: "Abr", valor: 54000 },
];

export const equipamentosMaisAlugados = [
  { nome: "Betoneira", alugueis: 48 },
  { nome: "Andaime", alugueis: 36 },
  { nome: "Gerador", alugueis: 28 },
  { nome: "Martelete", alugueis: 22 },
  { nome: "Serra", alugueis: 18 },
];

export const formatBRL = (n: number) =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });