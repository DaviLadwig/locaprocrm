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
import { addLocacao, updateLocacao } from "@/lib/store";
import type { Locacao } from "@/lib/mock-data";

const schema = z.object({
  cliente: z.string().trim().min(2, "Cliente obrigatório"),
  equipamentos: z
    .array(z.object({ nome: z.string().min(1), qtd: z.number().min(1) }))
    .min(1, "Pelo menos um equipamento"),
  inicio: z.string().min(1, "Data de início obrigatória"),
  fim: z.string().min(1, "Data de fim obrigatória"),
  valor: z.number().min(0, "Valor inválido"),
});

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  locacao?: Locacao | null;
};

type FormState = {
  cliente: string;
  equipamentos: { nome: string; qtd: number }[];
  inicio: string;
  fim: string;
  valor: number;
};

const empty: FormState = {
  cliente: "",
  equipamentos: [{ nome: "", qtd: 1 }],
  inicio: "",
  fim: "",
  valor: 0,
};

export function LocacaoFormDialog({ open, onOpenChange, locacao }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const editing = !!locacao;

  useEffect(() => {
    if (open) {
      setForm(
        locacao
          ? {
              cliente: locacao.cliente,
              equipamentos: locacao.equipamentos,
              inicio: locacao.inicio,
              fim: locacao.fim,
              valor: locacao.valor,
            }
          : empty,
      );
    }
  }, [open, locacao]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    if (editing && locacao) {
      updateLocacao(locacao.id, parsed.data);
      toast.success("Locação atualizada");
    } else {
      addLocacao(parsed.data);
      toast.success("Locação cadastrada");
    }
    onOpenChange(false);
  };

  const addEquipamento = () => {
    setForm({ ...form, equipamentos: [...form.equipamentos, { nome: "", qtd: 1 }] });
  };

  const updateEquipamento = (index: number, field: string, value: string | number) => {
    const newEquipamentos = [...form.equipamentos];
    newEquipamentos[index] = { ...newEquipamentos[index], [field]: value };
    setForm({ ...form, equipamentos: newEquipamentos });
  };

  const removeEquipamento = (index: number) => {
    if (form.equipamentos.length > 1) {
      setForm({ ...form, equipamentos: form.equipamentos.filter((_, i) => i !== index) });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar Locação" : "Nova Locação"}</DialogTitle>
          <DialogDescription>
            {editing ? "Atualize os dados da locação." : "Cadastre uma nova locação no sistema."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cliente">Cliente *</Label>
            <Input
              id="cliente"
              value={form.cliente}
              onChange={(e) => setForm({ ...form, cliente: e.target.value })}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Equipamentos</Label>
            {form.equipamentos.map((eq, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Input
                    placeholder="Nome do equipamento"
                    value={eq.nome}
                    onChange={(e) => updateEquipamento(index, "nome", e.target.value)}
                    required
                  />
                </div>
                <div className="w-20">
                  <Input
                    type="number"
                    min={1}
                    value={eq.qtd}
                    onChange={(e) => updateEquipamento(index, "qtd", Number(e.target.value))}
                    required
                  />
                </div>
                {form.equipamentos.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeEquipamento(index)}
                  >
                    Remover
                  </Button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addEquipamento}>
              Adicionar Equipamento
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inicio">Data de Início *</Label>
              <Input
                id="inicio"
                type="date"
                value={form.inicio}
                onChange={(e) => setForm({ ...form, inicio: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fim">Data de Fim *</Label>
              <Input
                id="fim"
                type="date"
                value={form.fim}
                onChange={(e) => setForm({ ...form, fim: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor">Valor Total (R$) *</Label>
            <Input
              id="valor"
              type="number"
              min={0}
              step="0.01"
              value={form.valor}
              onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })}
              required
            />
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
