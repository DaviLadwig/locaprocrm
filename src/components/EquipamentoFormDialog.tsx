import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { addEquipamento, updateEquipamento } from "@/lib/store";
import type { Equipamento } from "@/lib/mock-data";

const schema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(100),
  categoria: z.string().trim().min(2, "Categoria obrigatória").max(60),
  status: z.enum(["disponivel", "alugado", "manutencao"]),
  valorDiario: z.number().min(0, "Valor inválido").max(1_000_000),
  quantidade: z.number().int("Qtd inteira").min(0).max(100_000),
});

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  equipamento?: Equipamento | null;
};

type FormState = {
  nome: string;
  categoria: string;
  status: "disponivel" | "alugado" | "manutencao";
  valorDiario: number;
  quantidade: number;
};
const empty: FormState = {
  nome: "",
  categoria: "",
  status: "disponivel",
  valorDiario: 0,
  quantidade: 1,
};

export function EquipamentoFormDialog({ open, onOpenChange, equipamento }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const editing = !!equipamento;

  useEffect(() => {
    if (open) {
      setForm(
        equipamento
          ? {
              nome: equipamento.nome,
              categoria: equipamento.categoria,
              status: equipamento.status,
              valorDiario: equipamento.valorDiario,
              quantidade: equipamento.quantidade,
            }
          : empty,
      );
    }
  }, [open, equipamento]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    if (editing && equipamento) {
      updateEquipamento(equipamento.id, parsed.data);
      toast.success("Equipamento atualizado");
    } else {
      addEquipamento(parsed.data);
      toast.success("Equipamento cadastrado");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar Equipamento" : "Novo Equipamento"}</DialogTitle>
          <DialogDescription>
            {editing ? "Atualize os dados do equipamento." : "Cadastre um equipamento no estoque."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome *</Label>
            <Input
              id="nome"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              maxLength={100}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="categoria">Categoria *</Label>
            <Input
              id="categoria"
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              placeholder="Ex.: Betoneiras, Andaimes..."
              maxLength={60}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="valor">Valor diário (R$) *</Label>
              <Input
                id="valor"
                type="number"
                min={0}
                step="0.01"
                value={form.valorDiario}
                onChange={(e) => setForm({ ...form, valorDiario: Number(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qtd">Quantidade *</Label>
              <Input
                id="qtd"
                type="number"
                min={0}
                step="1"
                value={form.quantidade}
                onChange={(e) => setForm({ ...form, quantidade: Number(e.target.value) })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as typeof form.status })}
              className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="disponivel">Disponível</option>
              <option value="alugado">Alugado</option>
              <option value="manutencao">Manutenção</option>
            </select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-gradient-primary shadow-glow">
              {editing ? "Salvar" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
