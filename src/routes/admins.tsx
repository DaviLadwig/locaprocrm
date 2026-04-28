import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, UserPlus, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admins")({
  head: () => ({ meta: [{ title: "Administradores — LocaPro" }] }),
  component: Admins,
});

type Row = { id: string; nome: string | null; avatar_url: string | null };

function Admins() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "admin");
    const ids = (roles ?? []).map((r) => r.user_id);
    if (ids.length === 0) {
      setRows([]);
      setLoading(false);
      return;
    }
    const { data } = await supabase.from("profiles").select("id,nome,avatar_url").in("id", ids);
    setRows(data ?? []);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <AppLayout title="Administradores">
      <div className="space-y-6 max-w-3xl">
        <Card className="p-5 bg-gradient-card shadow-elegant">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Como adicionar novos administradores</p>
              <p className="text-sm text-muted-foreground mt-1">
                Cada cliente seu deve criar a própria conta. Use o botão abaixo para enviar um
                convite, ou peça que ele acesse a tela de login e clique em{" "}
                <strong>"Criar conta"</strong>. Toda nova conta entra automaticamente como
                administrador.
              </p>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Administradores ativos ({rows.length})</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" /> Novo administrador
              </Button>
            </DialogTrigger>
            <NewAdminDialog
              onDone={() => {
                setOpen(false);
                load();
              }}
            />
          </Dialog>
        </div>

        <Card className="bg-gradient-card shadow-elegant overflow-hidden">
          {loading ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Nenhum administrador encontrado.
            </div>
          ) : (
            <div className="divide-y">
              {rows.map((r) => {
                const initials = (r.nome || "AD").slice(0, 2).toUpperCase();
                return (
                  <div key={r.id} className="p-4 flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      {r.avatar_url && <AvatarImage src={r.avatar_url} alt={r.nome ?? ""} />}
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{r.nome ?? "Sem nome"}</p>
                      <p className="text-xs text-muted-foreground">Administrador</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}

function NewAdminDialog({ onDone }: { onDone: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const redirect = typeof window !== "undefined" ? window.location.origin : undefined;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirect, data: { nome } },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Administrador criado! Compartilhe email e senha com a pessoa.");
    setNome("");
    setEmail("");
    setPassword("");
    onDone();
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Criar novo administrador</DialogTitle>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="an">Nome</Label>
          <Input id="an" required value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ae">Email</Label>
          <Input
            id="ae"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ap">Senha provisória (mín. 6)</Label>
          <Input
            id="ap"
            type="password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          A pessoa poderá entrar imediatamente com esse email e senha. Recomende que ela troque a
          senha no primeiro acesso.
        </p>
        <DialogFooter>
          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Criar conta
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
