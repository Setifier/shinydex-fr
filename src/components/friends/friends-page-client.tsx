"use client";

import { useState, useTransition, useCallback, useRef } from "react";
import Link from "next/link";
import { Search, UserPlus, UserCheck, UserX, Clock, Users, X, Check } from "lucide-react";
import { UserAvatar } from "@/components/avatar/user-avatar";
import { sendFriendRequestAction } from "@/actions/send-friend-request.action";
import { acceptFriendRequestAction } from "@/actions/accept-friend-request.action";
import { declineFriendRequestAction } from "@/actions/decline-friend-request.action";
import { removeFriendAction } from "@/actions/remove-friend.action";
import { searchTrainersAction, type TrainerSearchResult } from "@/actions/search-trainers.action";
import { useRouter } from "next/navigation";

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  USER:      { label: "Dresseur",   color: "bg-slate-700/60 text-slate-300 border-slate-600/40" },
  EDITOR:    { label: "Éditeur",    color: "bg-blue-900/40 text-blue-300 border-blue-600/40" },
  MODERATOR: { label: "Modérateur", color: "bg-purple-900/40 text-purple-300 border-purple-600/40" },
  STAR:      { label: "Vedette",    color: "bg-yellow-900/40 text-yellow-300 border-yellow-600/40" },
  ADMIN:     { label: "Admin",      color: "bg-red-900/40 text-red-300 border-red-600/40" },
};

export type FriendData = {
  friendshipId: string;
  userId: string;
  hunterName: string;
  avatar: string;
  avatarBackground: string;
  role: string;
  caughtCount: number;
  total: number;
};

export type PendingRequest = {
  friendshipId: string;
  senderId: string;
  senderHunterName: string;
  senderAvatar: string;
  senderAvatarBackground: string;
  senderRole: string;
  senderCaughtCount: number;
  total: number;
};

interface Props {
  friends: FriendData[];
  pendingRequests: PendingRequest[];
  total: number;
}

export function FriendsPageClient({ friends, pendingRequests, total }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Listes locales pour optimistic updates
  const [localFriends, setLocalFriends] = useState(friends);
  const [localPending, setLocalPending] = useState(pendingRequests);

  // Recherche
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<TrainerSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");
      const results = await searchTrainersAction(value);
      setSearchResults(results);
      setIsSearching(false);
    }, 350);
  }, []);

  // Accepter une demande
  function handleAccept(friendshipId: string) {
    const req = localPending.find((r) => r.friendshipId === friendshipId);
    if (!req) return;
    setLocalPending((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
    setLocalFriends((prev) => [
      ...prev,
      {
        friendshipId,
        userId: req.senderId,
        hunterName: req.senderHunterName,
        avatar: req.senderAvatar,
        avatarBackground: req.senderAvatarBackground,
        role: req.senderRole,
        caughtCount: req.senderCaughtCount,
        total: req.total,
      },
    ]);
    startTransition(async () => {
      const res = await acceptFriendRequestAction(friendshipId);
      if (res.error) {
        setLocalPending((prev) => [...prev, req]);
        setLocalFriends((prev) => prev.filter((f) => f.friendshipId !== friendshipId));
      }
    });
  }

  // Refuser une demande
  function handleDecline(friendshipId: string) {
    setLocalPending((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
    startTransition(async () => {
      const res = await declineFriendRequestAction(friendshipId);
      if (res.error) router.refresh();
    });
  }

  // Supprimer un ami
  function handleRemove(friendshipId: string) {
    setLocalFriends((prev) => prev.filter((f) => f.friendshipId !== friendshipId));
    startTransition(async () => {
      const res = await removeFriendAction(friendshipId);
      if (res.error) router.refresh();
    });
  }

  // Envoyer une demande depuis la recherche
  function handleSendRequest(targetId: string) {
    setSearchResults((prev) =>
      prev.map((r) =>
        r.id === targetId
          ? { ...r, friendshipStatus: "PENDING", isSender: true }
          : r
      )
    );
    startTransition(async () => {
      const res = await sendFriendRequestAction(targetId);
      if (res.error) setSearchError(res.error);
    });
  }

  const pct = (count: number) => total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="min-h-screen px-4 py-16">
      <div className="mx-auto max-w-xl space-y-10">

        {/* En-tête */}
        <div>
          <h1 className="text-2xl font-heading tracking-tight">Mes amis</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {localFriends.length} ami{localFriends.length !== 1 ? "s" : ""}
            {localPending.length > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/20 text-primary">
                {localPending.length} demande{localPending.length > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>

        {/* Rechercher un dresseur */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Rechercher un dresseur
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Nom de dresseur…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted/30 border border-border/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/30 text-sm outline-none transition-all"
            />
          </div>

          {isSearching && (
            <p className="text-sm text-muted-foreground text-center py-2">Recherche…</p>
          )}

          {searchError && (
            <p className="text-sm text-red-400">{searchError}</p>
          )}

          {!isSearching && query.length >= 2 && searchResults.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Aucun dresseur trouvé pour &ldquo;{query}&rdquo;
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2">
              {searchResults.map((trainer) => (
                <SearchResultCard
                  key={trainer.id}
                  trainer={trainer}
                  total={total}
                  onSendRequest={handleSendRequest}
                />
              ))}
            </div>
          )}
        </section>

        {/* Demandes en attente */}
        {localPending.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Clock className="size-3.5" />
              Demandes reçues
            </h2>
            <div className="space-y-2">
              {localPending.map((req) => (
                <PendingCard
                  key={req.friendshipId}
                  request={req}
                  pct={pct(req.senderCaughtCount)}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                />
              ))}
            </div>
          </section>
        )}

        {/* Liste d'amis */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Users className="size-3.5" />
            Mes amis
          </h2>

          {localFriends.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <UserPlus className="size-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                Pas encore d&apos;amis.<br />
                Recherche des dresseurs ci-dessus pour envoyer une demande.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {localFriends.map((friend) => (
                <FriendCard
                  key={friend.friendshipId}
                  friend={friend}
                  pct={pct(friend.caughtCount)}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

/* ─── Sous-composants ──────────────────────────────────────────── */

function FriendCard({
  friend,
  pct,
  onRemove,
}: {
  friend: FriendData;
  pct: number;
  onRemove: (id: string) => void;
}) {
  const [removing, setRemoving] = useState(false);
  const roleInfo = ROLE_LABELS[friend.role] ?? ROLE_LABELS.USER;

  return (
    <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-muted/20 border border-border/30 group">
      <Link href={`/dresseur/${friend.hunterName}`} className="shrink-0">
        <UserAvatar avatar={friend.avatar} background={friend.avatarBackground} size="md" />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/dresseur/${friend.hunterName}`}
            className="font-semibold text-sm hover:text-primary transition-colors"
          >
            {friend.hunterName}
          </Link>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
        </div>

        <div className="mt-1.5">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-0.5">
            <span>{friend.caughtCount} shiny</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1 rounded-full bg-muted/50 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                background: pct === 100
                  ? "linear-gradient(90deg, #facc15, #f59e0b)"
                  : "linear-gradient(90deg, #399ab4, #35be7c)",
              }}
            />
          </div>
        </div>
      </div>

      {removing ? (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => onRemove(friend.friendshipId)}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-red-900/30 text-red-400 border border-red-700/30 hover:bg-red-900/50 transition-colors"
          >
            Confirmer
          </button>
          <button
            onClick={() => setRemoving(false)}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-muted/40 text-muted-foreground border border-border/40 hover:bg-muted/70 transition-colors"
          >
            Annuler
          </button>
        </div>
      ) : (
        <button
          onClick={() => setRemoving(true)}
          className="shrink-0 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
          title="Retirer des amis"
        >
          <UserX className="size-4" />
        </button>
      )}
    </div>
  );
}

function PendingCard({
  request,
  pct,
  onAccept,
  onDecline,
}: {
  request: PendingRequest;
  pct: number;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
}) {
  const roleInfo = ROLE_LABELS[request.senderRole] ?? ROLE_LABELS.USER;

  return (
    <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20">
      <Link href={`/dresseur/${request.senderHunterName}`} className="shrink-0">
        <UserAvatar avatar={request.senderAvatar} background={request.senderAvatarBackground} size="md" />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/dresseur/${request.senderHunterName}`}
            className="font-semibold text-sm hover:text-primary transition-colors"
          >
            {request.senderHunterName}
          </Link>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">{request.senderCaughtCount} shiny · {pct}%</p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => onAccept(request.friendshipId)}
          className="p-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors"
          title="Accepter"
        >
          <Check className="size-4" />
        </button>
        <button
          onClick={() => onDecline(request.friendshipId)}
          className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground border border-border/40 hover:bg-muted/70 transition-colors"
          title="Refuser"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}

function SearchResultCard({
  trainer,
  total,
  onSendRequest,
}: {
  trainer: TrainerSearchResult;
  total: number;
  onSendRequest: (id: string) => void;
}) {
  const roleInfo = ROLE_LABELS[trainer.role] ?? ROLE_LABELS.USER;
  const pct = total > 0 ? Math.round((trainer.caughtCount / total) * 100) : 0;
  const status = trainer.friendshipStatus;

  let actionBtn: React.ReactNode;
  if (status === "ACCEPTED") {
    actionBtn = (
      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-primary/15 text-primary border border-primary/25 font-medium">
        <UserCheck className="size-3.5" />
        Ami
      </span>
    );
  } else if (status === "PENDING" && trainer.isSender) {
    actionBtn = (
      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-muted/40 text-muted-foreground border border-border/40 font-medium">
        <Clock className="size-3.5" />
        Envoyée
      </span>
    );
  } else if (status === "PENDING" && !trainer.isSender) {
    actionBtn = (
      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-amber-900/30 text-amber-400 border border-amber-700/30 font-medium">
        <Clock className="size-3.5" />
        Reçue
      </span>
    );
  } else {
    actionBtn = (
      <button
        onClick={() => onSendRequest(trainer.id)}
        className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors font-medium"
      >
        <UserPlus className="size-3.5" />
        Ajouter
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-muted/20 border border-border/30">
      <Link href={`/dresseur/${trainer.hunterName}`} className="shrink-0">
        <UserAvatar avatar={trainer.avatar} background={trainer.avatarBackground} size="sm" />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/dresseur/${trainer.hunterName}`}
            className="font-semibold text-sm hover:text-primary transition-colors"
          >
            {trainer.hunterName}
          </Link>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">{trainer.caughtCount} shiny · {pct}%</p>
      </div>

      {actionBtn}
    </div>
  );
}
