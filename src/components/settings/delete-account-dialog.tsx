"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteAccountAction } from "@/actions/delete-account.action";

interface DeleteAccountDialogProps {
  /** Texte à recopier pour confirmer (nom de dresseur, ou email à défaut) */
  confirmationText: string;
  requiresPassword: boolean;
}

export function DeleteAccountDialog({ confirmationText, requiresPassword }: DeleteAccountDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, pending]);

  const close = () => {
    if (pending) return;
    setOpen(false);
    setConfirmation("");
    setPassword("");
    setError(null);
  };

  const canSubmit =
    confirmation.trim() === confirmationText && (!requiresPassword || password.length > 0);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setPending(true);
    setError(null);

    const result = await deleteAccountAction({
      confirmation: confirmation.trim(),
      password: requiresPassword ? password : undefined,
    });

    if (result.error) {
      setError(result.error);
      setPending(false);
      return;
    }

    toast.success("Votre compte a été supprimé.");
    window.location.href = "/";
  };

  return (
    <>
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        Supprimer mon compte
      </Button>

      {mounted && open && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="relative w-full max-w-md rounded-2xl bg-card border border-destructive/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="absolute top-3 right-3 size-8 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center transition-colors"
            >
              <X className="size-4" />
            </button>

            <form onSubmit={handleDelete} className="p-6 space-y-5">
              <div className="flex items-start gap-3 pr-8">
                <AlertTriangle className="size-6 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 id="delete-account-title" className="text-lg font-semibold">
                    Supprimer définitivement le compte
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Votre profil, votre collection, vos amis et vos demandes d&apos;amitié seront
                    effacés immédiatement. Cette action est irréversible.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="delete-confirmation" className="text-sm">
                  Tapez <span className="font-semibold text-foreground">{confirmationText}</span> pour confirmer
                </Label>
                <Input
                  id="delete-confirmation"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  autoComplete="off"
                  autoFocus
                />
              </div>

              {requiresPassword && (
                <div className="space-y-2">
                  <Label htmlFor="delete-password" className="text-sm">Mot de passe</Label>
                  <Input
                    id="delete-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
              )}

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={close} disabled={pending}>
                  Annuler
                </Button>
                <Button type="submit" variant="destructive" disabled={!canSubmit || pending}>
                  {pending ? "Suppression…" : "Supprimer définitivement"}
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
