import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { LocacaoFormDialog } from "@/components/LocacaoFormDialog";
import { useLocacoes, removeLocacao } from "@/lib/store";
import { formatBRL } from "@/lib/mock-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Calendar, Pencil, Trash2 } from "lucide-react";
import type { Locacao } from "@/lib/mock-data";

export const Route = createFileRoute("/locacoes")({
  head: () => ({ meta: [{ title: "Locações — LocaPro" }] }),
  component: Locacoes,
});

function Locacoes() {
  const locacoes = useLocacoes();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Locacao | null>(null);
  const [toDelete, setToDelete] = useState<Locacao | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (l: Locacao) => {
    setEditing(l);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    removeLocacao(toDelete.id);
    toast.success("Locação removida");
    setToDelete(null);
  };

  return (
    <AppLayout title="Locações">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">{locacoes?.length ?? 0} locações registradas</p>
          <Button className="bg-gradient-primary shadow-glow" onClick={openNew}>
            <Plus className="h-4 w-4" /> Nova Locação
          </Button>
        </div>

        <Card className="bg-gradient-card shadow-elegant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Código</th>
                  <th className="px-5 py-3 font-medium">Cliente</th>
                  <th className="px-5 py-3 font-medium">Equipamentos</th>
                  <th className="px-5 py-3 font-medium">Período</th>
                  <th className="px-5 py-3 font-medium">Valor</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {locacoes?.map((l) => (
                  <tr key={l.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-4 font-mono text-sm font-medium text-primary">{l.id}</td>
                    <td className="px-5 py-4 text-sm font-medium">{l.cliente}</td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">
                      {l.equipamentos.map((e) => `${e.qtd}× ${e.nome}`).join(", ")}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(l.inicio).toLocaleDateString("pt-BR")} →{" "}
                        {new Date(l.fim).toLocaleDateString("pt-BR")}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold">{formatBRL(l.valor)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8"
                          title="Editar"
                          onClick={() => openEdit(l)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          title="Excluir"
                          onClick={() => setToDelete(l)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <LocacaoFormDialog open={formOpen} onOpenChange={setFormOpen} locacao={editing} />

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir locação?</DialogTitle>
            <DialogDescription>
              {toDelete?.cliente} será removida permanentemente. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Cancelar
            </Button>
            <Button
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
