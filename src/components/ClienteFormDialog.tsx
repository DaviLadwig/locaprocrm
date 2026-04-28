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
import { addCliente, updateCliente } from "@/lib/store";
import type { Cliente } from "@/lib/mock-data";

const schema = z.object({
  nome: z.string().trim().min(2, "Nome muito curto").max(100),
  empresa: z.string().trim().max(100).optional().or(z.literal("")),
  telefone: z.string().trim().min(8, "Telefone inválido").max(20),
  documento: z.string().trim().min(11, "Documento inválido").max(20),
  tipo: z.enum(["ativo", "inativo", "recorrente"]),
});

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  cliente?: Cliente | null;
};

type FormState = {
  nome: string;
  empresa: string;
  telefone: string;
  documento: string;
  tipo: "ativo" | "inativo" | "recorrente";
};
const empty: FormState = { nome: "", empresa: "", telefone: "", documento: "", tipo: "ativo" };

export function ClienteFormDialog({ open, onOpenChange, cliente }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const editing = !!cliente;

  useEffect(() => {
    if (open) {
      setForm(
        cliente
          ? {
              nome: cliente.nome,
              empresa: cliente.empresa ?? "",
              telefone: cliente.telefone,
              documento: cliente.documento,
              tipo: cliente.tipo,
            }
          : empty,
      );
    }
  }, [open, cliente]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    const data = {
      ...parsed.data,
      empresa: parsed.data.empresa || undefined,
    };
    if (editing && cliente) {
      updateCliente(cliente.id, data);
      toast.success("Cliente atualizado");
    } else {
      addCliente(data);
      toast.success("Cliente cadastrado");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
          <DialogDescription>
            {editing ? "Atualize os dados do cliente." : "Cadastre um novo cliente no sistema."}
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
            <Label htmlFor="empresa">Empresa</Label>
            <Input
              id="empresa"
              value={form.empresa}
              onChange={(e) => setForm({ ...form, empresa: e.target.value })}
              maxLength={100}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone *</Label>
              <Input
                id="telefone"
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="(11) 90000-0000"
                maxLength={20}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="documento">CPF / CNPJ *</Label>
              <Input
                id="documento"
                value={form.documento}
                onChange={(e) => setForm({ ...form, documento: e.target.value })}
                maxLength={20}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value as typeof form.tipo })}
              className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="ativo">Ativo</option>
              <option value="recorrente">Recorrente</option>
              <option value="inativo">Inativo</option>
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
