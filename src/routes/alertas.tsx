import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Clock, AlertTriangle, MessageCircle } from "lucide-react";
import { useClientes, useLocacoes } from "@/lib/store";
import { buildPendingNotifications, buildWhatsappUrl } from "@/lib/notifications";

export const Route = createFileRoute("/alertas")({
  head: () => ({ meta: [{ title: "Alertas — LocaPro" }] }),
  component: Alertas,
});

function Alertas() {
  const clientes = useClientes();
  const locacoes = useLocacoes();
  const pendingAlerts = useMemo(
    () => buildPendingNotifications(clientes, locacoes),
    [clientes, locacoes],
  );
  const [messages, setMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    setMessages(Object.fromEntries(pendingAlerts.map((alert) => [alert.id, alert.message])));
  }, [pendingAlerts]);

  const handleMessageChange = (id: string, value: string) => {
    setMessages((prev) => ({ ...prev, [id]: value }));
  };

  const handleSendWhatsApp = (alertId: string) => {
    const alert = pendingAlerts.find((item) => item.id === alertId);
    if (!alert || !alert.telefone) return;
    const message = messages[alertId] ?? alert.message;
    window.open(buildWhatsappUrl(alert.telefone, message), "_blank");
  };

  return (
    <AppLayout title="Alertas e Automações">
      <div className="space-y-4 max-w-4xl">
        <p className="text-sm text-muted-foreground">
          Estas são as notificações geradas automaticamente com base nas locações próximas do
          vencimento ou em atraso. Revise a mensagem e confirme o envio pelo WhatsApp.
        </p>

        {pendingAlerts.length === 0 ? (
          <Card className="p-6 bg-gradient-card shadow-elegant text-center text-muted-foreground">
            Nenhum alerta de locação no momento.
          </Card>
        ) : (
          pendingAlerts.map((alert) => (
            <Card key={alert.id} className="p-4 bg-gradient-card shadow-elegant">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border ${
                      alert.type === "atraso"
                        ? "border-destructive bg-destructive/10 text-destructive"
                        : "border-warning/30 bg-warning/15 text-warning-foreground"
                    }`}
                  >
                    {alert.type === "atraso" ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) : (
                      <Clock className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{alert.title}</p>
                    <p className="text-sm text-muted-foreground mt-1">{alert.desc}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:items-end">
                  <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {alert.action}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!alert.telefone}
                    onClick={() => handleSendWhatsApp(alert.id)}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Abrir WhatsApp
                  </Button>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-2">
                  Mensagem sugerida
                </p>
                <Textarea
                  value={messages[alert.id] ?? alert.message}
                  onChange={(event) => handleMessageChange(alert.id, event.target.value)}
                  rows={5}
                />
                {!alert.telefone && (
                  <p className="mt-2 text-sm text-destructive">
                    Telefone do cliente não encontrado. Cadastre o telefone do cliente para enviar a
                    mensagem.
                  </p>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </AppLayout>
  );
}
