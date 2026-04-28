import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/StatusBadge";
import { ClienteFormDialog } from "@/components/ClienteFormDialog";
import { useClientes, removeCliente } from "@/lib/store";
import type { Cliente } from "@/lib/mock-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Search, Phone, MessageCircle, Pencil, Trash2 } from "lucide-react";

export const Route = createFileRoute("/clientes")({
  head: () => ({ meta: [{ title: "Clientes — LocaPro" }] }),
  component: Clientes,
});

function Clientes() {
  const clientes = useClientes();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Cliente | null>(null);
  const [toDelete, setToDelete] = useState<Cliente | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.empresa?.toLowerCase().includes(q) ||
        c.documento.toLowerCase().includes(q) ||
        c.telefone.toLowerCase().includes(q),
    );
  }, [clientes, query]);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (c: Cliente) => {
    setEditing(c);
    setFormOpen(true);
  };
  const confirmDelete = () => {
    if (!toDelete) return;
    removeCliente(toDelete.id);
    // toast.success("Cliente removido");
    setToDelete(null);
  };

  return (
    <AppLayout title="Clientes">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente..."
              className="pl-9 bg-card"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button className="bg-gradient-primary shadow-glow" onClick={openNew}>
            <Plus className="h-4 w-4" /> Novo Cliente
          </Button>
        </div>

        {filtered.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground bg-gradient-card">
            Nenhum cliente encontrado.
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => (
              <Card
                key={c.id}
                className="p-5 bg-gradient-card shadow-elegant hover:shadow-elevated transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{c.nome}</h3>
                    {c.empresa && (
                      <p className="text-sm text-muted-foreground truncate">{c.empresa}</p>
                    )}
                  </div>
                  <StatusBadge status={c.tipo} />
                </div>
                <div className="mt-4 space-y-1.5 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Doc:</span> {c.documento}
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Tel:</span> {c.telefone}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t flex items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground">
                    <p className="font-semibold text-foreground text-base">{c.totalLocacoes}</p>
                    <p>locações</p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="outline" className="h-9 w-9" title="Ligar">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" className="h-9 w-9" title="WhatsApp">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-9 w-9"
                      title="Editar"
                      onClick={() => openEdit(c)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-9 w-9 text-destructive hover:text-destructive"
                      title="Excluir"
                      onClick={() => setToDelete(c)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ClienteFormDialog open={formOpen} onOpenChange={setFormOpen} cliente={editing} />

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir cliente?</DialogTitle>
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
