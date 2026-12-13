"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { X, ChevronDown, ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import { getPokemonById } from "@/lib/pokemon-data";
import type { Pokemon } from "@/types/pokemon";
import { PokemonModal } from "@/components/shinydex/pokemon-modal";

export type ProfileSectionData = {
  key: string;
  name: string;
  type: "region" | "form";
  pokemons: { id: string; name: string; imagePath: string; types?: string[] }[];
  ownerCaught: number;
  total: number;
  ownerPct: number;
};

interface Props {
  caughtCount: number;
  total: number;
  pct: number;
  sections: ProfileSectionData[];
  ownerCaughtIds: string[];
  viewerCaughtIds: string[] | null;
  viewerCaughtCount: number | null;
  hunterName: string;
}

export function PublicProfileStats({
  caughtCount,
  total,
  pct,
  sections,
  ownerCaughtIds,
  viewerCaughtIds,
  viewerCaughtCount,
  hunterName,
}: Props) {
  const [mounted, setMounted]           = useState(false);
  const [modalOpen, setModalOpen]       = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  // Pokémon detail (PokemonModal)
  const [detailPokemon, setDetailPokemon]         = useState<Pokemon | null>(null);
  const [detailPokemonList, setDetailPokemonList] = useState<Pokemon[]>([]);
  const [detailModalOpen, setDetailModalOpen]     = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const ownerSet  = useMemo(() => new Set(ownerCaughtIds), [ownerCaughtIds]);
  const viewerSet = useMemo(() => viewerCaughtIds ? new Set(viewerCaughtIds) : null, [viewerCaughtIds]);

  const viewerPct = viewerCaughtCount !== null && total > 0
    ? Math.round((viewerCaughtCount / total) * 100)
    : null;

  const openModal = useCallback((key: string) => {
    setExpandedKeys(new Set([key]));
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setDetailModalOpen(false);
    setDetailPokemon(null);
  }, []);

  const toggleSection = useCallback((key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }, []);

  const openDetail = useCallback((pokemonId: string, section: ProfileSectionData) => {
    const fullPokemon = getPokemonById(pokemonId);
    if (!fullPokemon) return;
    const fullList = section.pokemons
      .map((p) => getPokemonById(p.id))
      .filter((p): p is Pokemon => !!p);
    setDetailPokemon(fullPokemon);
    setDetailPokemonList(fullList);
    setDetailModalOpen(true);
  }, []);

  useEffect(() => {
    if (!modalOpen || detailModalOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalOpen, detailModalOpen, closeModal]);

  // Index où les formes commencent (pour insérer le séparateur)
  const firstFormIndex = sections.findIndex((s) => s.type === "form");

  return (
    <>
      {/* ── En-tête stats globales ────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-start justify-between text-sm gap-4">
          <span className="text-muted-foreground font-medium shrink-0">Collection de chromatiques</span>
          <div className="text-right">
            <div className={`font-bold tabular-nums ${pct === 100 ? "text-yellow-400" : "text-primary"}`}>
              {pct === 100 && <Star className="inline h-3.5 w-3.5 fill-yellow-400 mr-1 -mt-0.5" />}
              {caughtCount} / {total}
              <span className="text-muted-foreground font-normal ml-1.5">({pct}%)</span>
            </div>
            {viewerCaughtCount !== null && viewerPct !== null && (
              <div className="text-xs text-muted-foreground mt-0.5">
                Moi : {viewerCaughtCount} / {total}
                <span className="ml-1">({viewerPct}%)</span>
              </div>
            )}
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: pct === 100
                ? "linear-gradient(90deg, #facc15, #f59e0b)"
                : "linear-gradient(90deg, #399ab4, #35be7c)",
            }}
          />
        </div>
      </div>

      {/* ── Grille des sections (cliquables) ─────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {sections.map((section) => (
          <button
            key={section.key}
            type="button"
            onClick={() => openModal(section.key)}
            className="px-3 py-2 rounded-lg bg-muted/20 border border-border/30 text-left hover:border-border/60 hover:bg-muted/30 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-medium text-foreground group-hover:text-primary transition-colors truncate pr-1 ${section.type === "form" ? "uppercase tracking-wide text-[10px]" : ""}`}>
                {section.name}
              </span>
              <span className={`text-[10px] font-semibold tabular-nums shrink-0 ${
                section.ownerPct === 100 ? "text-yellow-400"
                : section.ownerPct >= 50 ? "text-primary"
                : "text-muted-foreground"
              }`}>
                {section.ownerPct}%
                {section.ownerPct === 100 && <Star className="inline h-2.5 w-2.5 fill-yellow-400 ml-0.5 -mt-0.5" />}
              </span>
            </div>
            <div className="h-1 rounded-full bg-muted/50 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${section.ownerPct}%`,
                  background: section.ownerPct === 100
                    ? "linear-gradient(90deg, #facc15, #f59e0b)"
                    : section.ownerPct >= 50
                    ? "linear-gradient(90deg, #399ab4, #35be7c)"
                    : "linear-gradient(90deg, #6b7280, #9ca3af)",
                }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* ── Modale accordéon ─────────────────────────── */}
      {mounted && modalOpen && createPortal(
        <div
          className="fixed inset-0 z-[200] overflow-y-auto bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div className="flex min-h-full items-start justify-center p-4 pt-12 pb-12">
            <div
              className="relative w-full max-w-2xl rounded-2xl bg-card border border-border/50 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header sticky */}
              <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-card rounded-t-2xl border-b border-border/30">
                <div>
                  <h2 className="text-base font-heading text-foreground">
                    Shinydex de {hunterName}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {caughtCount} / {total} — <span className="font-semibold text-primary">{pct}%</span>
                    {viewerCaughtCount !== null && viewerPct !== null && (
                      <span className="ml-2 text-muted-foreground">
                        · Moi : {viewerCaughtCount} ({viewerPct}%)
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-9 h-9 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-4"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Légende comparaison */}
              {viewerSet && (
                <div className="flex items-center gap-4 px-5 py-2.5 border-b border-border/20 bg-muted/5 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-3 h-3 rounded-sm border-2 border-[#35be7c] bg-[#35be7c]/10" />
                    Les deux
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-3 h-3 rounded-sm border-2 border-primary/40 bg-muted/10" />
                    Seulement {hunterName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-3 h-3 rounded-sm border border-border/30 opacity-40 bg-transparent" />
                    Pas capturé
                  </span>
                </div>
              )}

              {/* Accordéon */}
              <div className="divide-y divide-border/20">
                {sections.map((section, idx) => {
                  const isExpanded = expandedKeys.has(section.key);
                  const vCount = viewerSet
                    ? section.pokemons.filter((p) => viewerSet.has(p.id)).length
                    : null;

                  return (
                    <div key={section.key}>
                      {/* Séparateur régions → formes régionales */}
                      {idx === firstFormIndex && (
                        <div className="flex items-center gap-3 px-5 py-3 bg-muted/10">
                          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 shrink-0">
                            Formes régionales
                          </span>
                          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
                        </div>
                      )}

                      {/* Titre section */}
                      <button
                        type="button"
                        onClick={() => toggleSection(section.key)}
                        className="w-full flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          {isExpanded
                            ? <ChevronDown  className="size-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                            : <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                          }
                          <span className={`text-sm font-semibold text-foreground group-hover:text-primary transition-colors ${section.type === "form" ? "uppercase tracking-wide text-xs" : ""}`}>
                            {section.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {vCount !== null && (
                            <span className="text-[11px] text-[#35be7c] tabular-nums">
                              moi : {vCount}
                            </span>
                          )}
                          <span className={`text-xs font-semibold tabular-nums ${
                            section.ownerPct === 100 ? "text-yellow-400"
                            : section.ownerPct >= 50  ? "text-primary"
                            : "text-muted-foreground"
                          }`}>
                            {section.ownerCaught} / {section.total}
                            {section.ownerPct === 100 && <Star className="inline h-3 w-3 fill-yellow-400 ml-1 -mt-0.5" />}
                          </span>
                        </div>
                      </button>

                      {/* Grille Pokémon */}
                      {isExpanded && (
                        <div className="px-4 pb-4">
                          <div className="grid grid-cols-9 gap-1">
                            {section.pokemons.map((pokemon) => {
                              const ownerCaught  = ownerSet.has(pokemon.id);
                              const viewerCaught = viewerSet ? viewerSet.has(pokemon.id) : false;

                              return (
                                <button
                                  key={pokemon.id}
                                  type="button"
                                  title={ownerCaught ? pokemon.name : "???"}
                                  onClick={() => openDetail(pokemon.id, section)}
                                  className="aspect-square cursor-pointer group/card"
                                >
                                  <div
                                    className={`w-full h-full rounded border-2 overflow-hidden relative transition-all duration-150 group-hover/card:scale-110 group-hover/card:shadow-lg
                                      ${ownerCaught
                                        ? viewerSet && viewerCaught
                                          ? "border-[#35be7c] bg-[#35be7c]/10"
                                          : "border-primary/40 bg-muted/10"
                                        : "border-border/15 opacity-30"
                                      }
                                    `}
                                  >
                                    <Image
                                      src={ownerCaught ? pokemon.imagePath : "/assets/interro.png"}
                                      alt={ownerCaught ? pokemon.name : "???"}
                                      fill
                                      className={`object-contain p-0.5 ${!ownerCaught ? "opacity-60" : ""}`}
                                      sizes="48px"
                                    />
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="h-2 rounded-b-2xl" />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── PokemonModal (réutilisé depuis le Shinydex) ── */}
      {mounted && (
        <PokemonModal
          isOpen={detailModalOpen}
          pokemon={detailPokemon}
          onClose={() => { setDetailModalOpen(false); setDetailPokemon(null); }}
          allPokemonList={detailPokemonList}
          onNavigate={(p) => setDetailPokemon(p)}
          zIndex="z-[210]"
          compact
        />
      )}
    </>
  );
}
