import type { Cliente, Locacao } from "./mock-data";

type PendingNotification = {
  id: string;
  locacaoId: string;
  cliente: string;
  telefone?: string;
  title: string;
  desc: string;
  action: string;
  dueDate: string;
  daysLeft: number;
  message: string;
  equipamentos: string;
  type: "devolucao" | "atraso";
};

const DAY_MS = 1000 * 60 * 60 * 24;
const DUE_SOON_THRESHOLD = 7;

const normalizePhone = (phone: string) => phone.replace(/\D/g, "");

const formatDateBR = (date: Date) =>
  date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

const getCustomerPhone = (clientes: Cliente[], clienteName: string) =>
  clientes.find((c) => c.nome === clienteName)?.telefone;

const formatEquipamentos = (equipamentos: Locacao["equipamentos"]) =>
  equipamentos.map((item) => `${item.qtd}× ${item.nome}`).join(", ");

const buildMessage = (
  cliente: string,
  equipamentos: string,
  dueDate: string,
  daysLeft: number,
  type: "devolucao" | "atraso",
) => {
  if (type === "atraso") {
    return `Olá ${cliente}, sua locação de ${equipamentos} está em atraso desde ${dueDate}. Por favor, confirme o retorno e regularize o contrato.`;
  }

  return `Olá ${cliente}, sua locação de ${equipamentos} vence em ${daysLeft} dias, no dia ${dueDate}. Por favor, confirme a devolução.`;
};

export function buildPendingNotifications(
  clientes: Cliente[] | undefined,
  locacoes: Locacao[] | undefined,
): PendingNotification[] {
  if (!Array.isArray(clientes) || !Array.isArray(locacoes)) {
    return [];
  }

  const today = new Date();

  return locacoes
    .filter((locacao) => locacao.status !== "finalizada")
    .map((locacao) => {
      const due = new Date(`${locacao.fim}T23:59:59`);
      const diffMs = due.getTime() - today.getTime();
      const daysLeft = Math.ceil(diffMs / DAY_MS);
      const isLate = diffMs < 0;
      const isDueSoon = !isLate && daysLeft <= DUE_SOON_THRESHOLD;

      if (!isLate && !isDueSoon) {
        return null;
      }

      const equipamentos = formatEquipamentos(locacao.equipamentos);
      const clienteTelefone = getCustomerPhone(clientes, locacao.cliente);
      const dueDate = formatDateBR(due);
      const type = isLate ? "atraso" : "devolucao";
      const title = isLate ? "Locação atrasada" : "Devolução próxima";
      const desc = isLate
        ? `${locacao.cliente} — atraso de ${Math.abs(daysLeft)} dia(s) (${equipamentos})`
        : `${locacao.cliente} — vence em ${daysLeft} dia(s) (${equipamentos})`;
      const action = isLate ? "Cobrar" : "Lembrar cliente";
      const message = buildMessage(locacao.cliente, equipamentos, dueDate, daysLeft, type);

      return {
        id: `${locacao.id}-${type}`,
        locacaoId: locacao.id,
        cliente: locacao.cliente,
        telefone: clienteTelefone ? normalizePhone(clienteTelefone) : undefined,
        title,
        desc,
        action,
        dueDate,
        daysLeft,
        message,
        equipamentos,
        type,
      };
    })
    .filter((item): item is PendingNotification => item !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function buildWhatsappUrl(phone: string, message: string) {
  return `https://wa.me/55${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export type { PendingNotification };
