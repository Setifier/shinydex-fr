"use client";

import { useState, useTransition } from "react";
import { UserPlus, UserCheck, UserX, Clock, Check, X } from "lucide-react";
import { sendFriendRequestAction } from "@/actions/send-friend-request.action";
import { acceptFriendRequestAction } from "@/actions/accept-friend-request.action";
import { declineFriendRequestAction } from "@/actions/decline-friend-request.action";
import { removeFriendAction } from "@/actions/remove-friend.action";

type FriendshipStatus = "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "ACCEPTED";

interface Props {
  targetUserId: string;
  friendshipId: string | null;
  initialStatus: FriendshipStatus;
}

export function FriendshipButton({ targetUserId, friendshipId, initialStatus }: Props) {
  const [status, setStatus] = useState<FriendshipStatus>(initialStatus);
  const [currentFriendshipId, setCurrentFriendshipId] = useState(friendshipId);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSend() {
    setStatus("PENDING_SENT");
    startTransition(async () => {
      const res = await sendFriendRequestAction(targetUserId);
      if (res.error) {
        setStatus("NONE");
        setError(res.error);
      }
    });
  }

  function handleAccept() {
    if (!currentFriendshipId) return;
    setStatus("ACCEPTED");
    startTransition(async () => {
      const res = await acceptFriendRequestAction(currentFriendshipId);
      if (res.error) {
        setStatus("PENDING_RECEIVED");
        setError(res.error);
      }
    });
  }

  function handleDecline() {
    if (!currentFriendshipId) return;
    setStatus("NONE");
    setCurrentFriendshipId(null);
    startTransition(async () => {
      const res = await declineFriendRequestAction(currentFriendshipId);
      if (res.error) {
        setStatus("PENDING_RECEIVED");
        setCurrentFriendshipId(friendshipId);
        setError(res.error);
      }
    });
  }

  function handleRemove() {
    if (!currentFriendshipId) return;
    setStatus("NONE");
    setCurrentFriendshipId(null);
    setConfirmRemove(false);
    startTransition(async () => {
      const res = await removeFriendAction(currentFriendshipId);
      if (res.error) {
        setStatus("ACCEPTED");
        setCurrentFriendshipId(friendshipId);
        setError(res.error);
      }
    });
  }

  if (status === "ACCEPTED") {
    if (confirmRemove) {
      return (
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleRemove}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-900/30 text-red-400 border border-red-700/30 hover:bg-red-900/50 transition-colors"
          >
            <UserX className="size-4" />
            Confirmer
          </button>
          <button
            onClick={() => setConfirmRemove(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-muted/40 text-muted-foreground border border-border/40 hover:bg-muted/70 transition-colors"
          >
            Annuler
          </button>
        </div>
      );
    }
    return (
      <button
        onClick={() => setConfirmRemove(true)}
        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-primary/15 text-primary border border-primary/25 hover:bg-red-900/20 hover:text-red-400 hover:border-red-700/30 transition-colors"
      >
        <UserCheck className="size-4" />
        Ami
      </button>
    );
  }

  if (status === "PENDING_SENT") {
    return (
      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-muted/40 text-muted-foreground border border-border/40">
        <Clock className="size-4" />
        Demande envoyée
      </span>
    );
  }

  if (status === "PENDING_RECEIVED") {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-muted-foreground">Demande reçue</span>
        <button
          onClick={handleAccept}
          disabled={isPending}
          className="p-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors"
          title="Accepter"
        >
          <Check className="size-4" />
        </button>
        <button
          onClick={handleDecline}
          disabled={isPending}
          className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground border border-border/40 hover:bg-muted/70 transition-colors"
          title="Refuser"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  // NONE
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        onClick={handleSend}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors disabled:opacity-50"
      >
        <UserPlus className="size-4" />
        Ajouter
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
