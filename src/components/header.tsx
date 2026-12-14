"use client";

import { ROLE_LABELS } from "@/lib/roles";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Profile } from "@/lib/types";

// Event que les pages dossiers / contributions émettent après un publish
// pour rafraîchir le compteur "X publications en attente" sans attendre
// le prochain focus / polling.
export const PENDING_DEPLOY_EVENT = "lenoncote:pending-deploy-changed";

type PendingItem = { kind: string; label: string; detail?: string };

const MAX_LISTED = 15;

export function Header({ profile }: { profile: Profile }) {
  const supabase = createClient();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [deploying, setDeploying] = useState(false);

  const refreshPending = useCallback(async () => {
    try {
      const res = await fetch("/api/content/deploy", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setPendingCount(typeof data.pending_count === "number" ? data.pending_count : 0);
      setPendingItems(Array.isArray(data.pending_items) ? data.pending_items : []);
    } catch {}
  }, []);

  useEffect(() => {
    refreshPending();
    const onFocus = () => refreshPending();
    const onCustom = () => refreshPending();
    window.addEventListener("focus", onFocus);
    window.addEventListener(PENDING_DEPLOY_EVENT, onCustom);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(PENDING_DEPLOY_EVENT, onCustom);
    };
  }, [refreshPending]);

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      const res = await fetch("/api/content/deploy", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur");
      toast.success("Mise à jour du site lancée (≈ 1 min)");
      setPendingCount(0);
      setPendingItems([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setDeploying(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : profile.email?.[0]?.toUpperCase() ?? "?";

  const hasPending = (pendingCount ?? 0) > 0;

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-6">
      <div className="md:hidden font-bold text-lg">Le Non Coté</div>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        {/* Survol (ou focus clavier) : liste de ce qui partira sur le site. */}
        <div className="group relative">
          <Button
            size="sm"
            onClick={handleDeploy}
            disabled={deploying || !hasPending}
            className={hasPending ? "bg-[#E35205] hover:bg-[#c44604] text-white" : ""}
            variant={hasPending ? "default" : "outline"}
            aria-describedby={hasPending ? "pending-deploy-list" : undefined}
          >
            {deploying ? "Lancement…" : hasPending ? `Mettre à jour le site (${pendingCount})` : "Site à jour"}
          </Button>
          {hasPending && pendingItems.length > 0 && (
            <div
              id="pending-deploy-list"
              role="tooltip"
              className="invisible absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border bg-popover p-3 text-sm text-popover-foreground opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
            >
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Envoyé sur le site à la prochaine mise à jour{"\u00a0"}:
              </p>
              <ul className="max-h-80 space-y-1.5 overflow-y-auto">
                {pendingItems.slice(0, MAX_LISTED).map((it, i) => (
                  <li key={`${it.kind}-${it.label}-${i}`} className="leading-snug">
                    <span className="mr-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {it.kind}
                    </span>
                    {it.label}
                    {it.detail && <span className="text-xs text-muted-foreground"> ({it.detail})</span>}
                  </li>
                ))}
              </ul>
              {pendingItems.length > MAX_LISTED && (
                <p className="mt-2 text-xs text-muted-foreground">
                  et {pendingItems.length - MAX_LISTED} autre{pendingItems.length - MAX_LISTED > 1 ? "s" : ""}
                </p>
              )}
            </div>
          )}
        </div>
        <Badge variant={profile.role === "admin" ? "default" : "secondary"}>
          {ROLE_LABELS[profile.role] ?? profile.role}
        </Badge>
        <DropdownMenu>
          <DropdownMenuTrigger className="relative h-8 w-8 rounded-full cursor-pointer">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{profile.full_name}</p>
              <p className="text-xs text-muted-foreground">{profile.email}</p>
            </div>
            <DropdownMenuItem onClick={handleLogout}>
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
