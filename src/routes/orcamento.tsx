import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatBRL } from "@/lib/mock-data";
import { useEquipamentos } from "@/lib/store";
import { Plus, Minus, Trash2, MessageCircle, ShoppingCart } from "lucide-react";

export const Route = createFileRoute("/orcamento")({
  head: () => ({ meta: [{ title: "Orçamento Rápido — LocaPro" }] }),
  component: Orcamento,
});

function Orcamento() {
  const equipamentos = useEquipamentos();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [dias, setDias] = useState(7);
  const [cliente, setCliente] = useState("");
  const [search, setSearch] = useState("");

  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const sub = (id: string) =>
    setCart((c) => {
      const n = (c[id] ?? 0) - 1;
      const next = { ...c };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });
  const remove = (id: string) =>
    setCart((c) => {
      const n = { ...c };
      delete n[id];
      return n;
    });

  const filteredEquipamentos = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return equipamentos;
    return equipamentos.filter((e) => {
      const nome = e.nome.toLowerCase();
      const categoria = e.categoria.toLowerCase();
      return (
        nome.startsWith(query) ||
        categoria.startsWith(query) ||
        nome.includes(query) ||
        categoria.includes(query)
      );
    });
  }, [equipamentos, search]);

  const items = Object.entries(cart)
    .map(([id, qtd]) => {
      const eq = equipamentos.find((e) => e.id === id);
      if (!eq) return null;
      return { eq, qtd, subtotal: eq.valorDiario * qtd * dias };
    })
    .filter(Boolean) as { eq: typeof equipamentos[number]; qtd: number; subtotal: number }[];
  const total = items.reduce((s, i) => s + i.subtotal, 0);

  const gerarWhats = () => {
    if (!items.length) return;
    const linhas = items.map(
      (i) => `• ${i.qtd}× ${i.eq.nome} — ${formatBRL(i.eq.valorDiario)}/dia`,
    );
    const msg = [
      `*Orçamento de Locação*${cliente ? ` - ${cliente}` : ""}`,
      ``,
      `Período: ${dias} dias`,
      ``,
      `*Equipamentos:*`,
      ...linhas,
      ``,
      `*Total: ${formatBRL(total)}*`,
      ``,
      `_Orçamento gerado por LocaPro CRM_`,
    ].join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <AppLayout title="Orçamento Rápido">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Adicionar equipamentos
          </h2>
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="search" className="text-xs">
                  Buscar equipamentos
                </Label>
                <Input
                  id="search"
                  placeholder="Digite as iniciais ou nome do equipamento"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="mt-1"
                />
                {search.trim().length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {filteredEquipamentos.slice(0, 6).map((suggestion) => (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => setSearch(suggestion.nome)}
                        className="rounded-full border border-input bg-muted px-3 py-1 text-xs text-foreground transition hover:bg-background"
                      >
                        {suggestion.nome}
                      </button>
                    ))}
                    {filteredEquipamentos.length === 0 && (
                      <span className="text-xs text-muted-foreground">Nenhum equipamento encontrado.</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredEquipamentos.map((e) => (
              <Card
                key={e.id}
                className="p-4 bg-gradient-card shadow-elegant flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{e.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.categoria} · {formatBRL(e.valorDiario)}/dia
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {cart[e.id] && (
                    <>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => sub(e.id)}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-semibold">{cart[e.id]}</span>
                    </>
                  )}
                  <Button size="icon" className="h-8 w-8 bg-primary" onClick={() => add(e.id)}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="p-5 bg-gradient-card shadow-elevated">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingCart className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Carrinho</h3>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                {items.length}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div>
                <Label htmlFor="cli" className="text-xs">
                  Cliente (opcional)
                </Label>
                <Input
                  id="cli"
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                  placeholder="Nome do cliente"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="dias" className="text-xs">
                  Período (dias)
                </Label>
                <Input
                  id="dias"
                  type="number"
                  min={1}
                  value={dias}
                  onChange={(e) => setDias(Math.max(1, +e.target.value || 1))}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="border-t pt-3 space-y-2 max-h-72 overflow-y-auto">
              {!items.length && (
                <p className="text-sm text-muted-foreground text-center py-6">
                  Nenhum equipamento adicionado
                </p>
              )}
              {items.map((i) => (
                <div key={i.eq.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {i.qtd}× {i.eq.nome}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatBRL(i.subtotal)}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() => remove(i.eq.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t mt-3 pt-3 flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-2xl font-bold text-primary">{formatBRL(total)}</span>
            </div>

            <Button
              onClick={gerarWhats}
              disabled={!items.length}
              className="w-full mt-4 bg-success hover:bg-success/90 text-success-foreground"
            >
              <MessageCircle className="h-4 w-4" /> Gerar Orçamento WhatsApp
            </Button>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
