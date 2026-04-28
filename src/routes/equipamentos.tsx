import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/StatusBadge";
import { EquipamentoFormDialog } from "@/components/EquipamentoFormDialog";
import { useEquipamentos, removeEquipamento } from "@/lib/store";
import { formatBRL, type Equipamento } from "@/lib/mock-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Search, Package, Pencil, Trash2 } from "lucide-react";

export const Route = createFileRoute("/equipamentos")({
  head: () => ({ meta: [{ title: "Equipamentos — LocaPro" }] }),
  component: Equipamentos,
});

function Equipamentos() {
  const equipamentos = useEquipamentos();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Equipamento | null>(null);
  const [toDelete, setToDelete] = useState<Equipamento | null>(null);

  const total = equipamentos.reduce((s, e) => s + e.quantidade, 0);
  const disp = equipamentos
    .filter((e) => e.status === "disponivel")
    .reduce((s, e) => s + e.quantidade, 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return equipamentos;
    return equipamentos.filter(
      (e) => e.nome.toLowerCase().includes(q) || e.categoria.toLowerCase().includes(q),
    );
  }, [equipamentos, query]);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: Equipamento) => {
    setEditing(e);
    setFormOpen(true);
  };
  const confirmDelete = () => {
    if (!toDelete) return;
    removeEquipamento(toDelete.id);
    // toast.success("Equipamento removido");
    setToDelete(null);
  };

  return (
    <AppLayout title="Equipamentos">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar equipamento..."
                className="pl-9 bg-card"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <p className="text-sm text-muted-foreground hidden md:block whitespace-nowrap">
              <span className="font-semibold text-foreground">{disp}</span> de {total} disponíveis
            </p>
          </div>
          <Button className="bg-gradient-primary shadow-glow" onClick={openNew}>
            <Plus className="h-4 w-4" /> Novo Equipamento
          </Button>
        </div>

        {filtered.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground bg-gradient-card">
            Nenhum equipamento encontrado.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((e) => (
              <Card
                key={e.id}
                className="p-5 bg-gradient-card shadow-elegant hover:shadow-elevated transition-all"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Package className="h-6 w-6" />
                  </div>
                  <StatusBadge status={e.status} />
                </div>
                <h3 className="font-semibold truncate">{e.nome}</h3>
                <p className="text-xs text-muted-foreground">{e.categoria}</p>
                <div className="mt-4 pt-4 border-t flex items-end justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Diária</p>
                    <p className="text-lg font-bold text-primary">{formatBRL(e.valorDiario)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Estoque</p>
                    <p className="text-lg font-bold">{e.quantidade}</p>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-9 w-9"
                    title="Editar"
                    onClick={() => openEdit(e)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-9 w-9 text-destructive hover:text-destructive"
                    title="Excluir"
                    onClick={() => setToDelete(e)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <EquipamentoFormDialog open={formOpen} onOpenChange={setFormOpen} equipamento={editing} />

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir equipamento?</DialogTitle>
            <DialogDescription>
              {toDelete?.nome} será removido permanentemente. Esta ação não pode ser desfeita.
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
