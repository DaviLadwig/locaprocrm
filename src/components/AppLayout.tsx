import { ReactNode, useMemo } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import {
  Bell,
  Search,
  LogOut,
  User as UserIcon,
  Users as UsersIcon,
  Clock,
  AlertTriangle,
  TrendingDown,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { AuthGate } from "./AuthGate";
import { useAuth } from "@/lib/auth";
import { useClientes, useLocacoes } from "@/lib/store";
import { buildPendingNotifications, type PendingNotification } from "@/lib/notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useNavigate } from "@tanstack/react-router";

export function AppLayout({ children, title }: { children: ReactNode; title: string }) {
  return (
    <AuthGate>
      <LayoutInner title={title}>{children}</LayoutInner>
    </AuthGate>
  );
}

function LayoutInner({ children, title }: { children: ReactNode; title: string }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const initials = (profile?.nome || user?.email || "LP").slice(0, 2).toUpperCase();
  const locacoes = useLocacoes();
  const clientes = useClientes();
  const notifications: PendingNotification[] = useMemo(
    () => {
      if (!Array.isArray(clientes) || !Array.isArray(locacoes)) {
        return [];
      }
      return buildPendingNotifications(clientes, locacoes).slice(0, 5);
    },
    [clientes, locacoes],
  );

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-subtle">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center gap-3 px-4 md:px-6 border-b bg-card/80 backdrop-blur sticky top-0 z-10">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold tracking-tight truncate">{title}</h1>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar..." className="pl-9 w-64 bg-background" />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    aria-label="Notificações"
                  >
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0">
                  <div className="p-3 border-b">
                    <p className="font-semibold text-sm">Notificações</p>
                    <p className="text-xs text-muted-foreground">
                      {notifications.length} alertas pendentes
                    </p>
                  </div>
                  <div className="max-h-80 overflow-auto divide-y">
                    {notifications.length > 0 ? (
                      notifications.map((n, i) => (
                        <div key={i} className="p-3 flex items-start gap-3 hover:bg-accent/40">
                          <div
                            className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                              n.type === "atraso"
                                ? "text-destructive bg-destructive/10"
                                : "text-warning-foreground bg-warning/20"
                            }`}
                          >
                            {n.type === "atraso" ? (
                              <AlertTriangle className="h-4 w-4" />
                            ) : (
                              <Clock className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{n.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{n.desc}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-sm text-muted-foreground">
                        Nenhum alerta pendente.
                      </div>
                    )}
                  </div>
                  <div className="p-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => navigate({ to: "/alertas" })}
                    >
                      Ver todos os alertas
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring">
                    <Avatar className="h-9 w-9">
                      {profile?.avatar_url && (
                        <AvatarImage src={profile.avatar_url} alt={profile.nome ?? ""} />
                      )}
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold truncate">{profile?.nome ?? "Admin"}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/perfil">
                      <UserIcon className="h-4 w-4 mr-2" /> Meu perfil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/admins">
                      <UsersIcon className="h-4 w-4 mr-2" /> Administradores
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={async () => {
                      await signOut();
                      navigate({ to: "/login" });
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-2" /> Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
        <Toaster richColors position="top-right" />
      </div>
    </SidebarProvider>
  );
}
