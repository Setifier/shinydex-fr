"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronDown, ChevronRight, Search, Star, GitCompare } from "lucide-react";
import { getAllRegions, getRegionalForms } from "@/lib/pokemon-data";
import type { Pokemon } from "@/types/pokemon";
import { PublicPokemonCard } from "./public-pokemon-card";

const FORM_LABELS: Record<string, string> = {
  ALOLA:  "FORMES D'ALOLA",
  GALAR:  "FORMES DE GALAR",
  HISUI:  "FORMES DE HISUI",
  PALDEA: "FORMES DE PALDEA",
};

interface Section {
  name: string;
  id: string;
  pokemons: Pokemon[];
  type: "region" | "form";
  formKey?: string;
}

function nameToId(name: string): string {
  return (
    "pub-" +
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
  );
}

const SLIDER_VALUES = [6, 9, 12, 15, 18];

const GRID_CONFIG: Record<number, { gap: string; fontSize: string; padding: string }> = {
  6:  { gap: "gap-4",   fontSize: "text-sm",        padding: "p-4"   },
  9:  { gap: "gap-2.5", fontSize: "text-xs",        padding: "p-3"   },
  12: { gap: "gap-1.5", fontSize: "text-[0.65rem]", padding: "p-2"   },
  15: { gap: "gap-1",   fontSize: "text-[0.6rem]",  padding: "p-1.5" },
  18: { gap: "gap-0.5", fontSize: "text-[0.55rem]", padding: "p-1"   },
};

const ALL_SECTIONS: Section[] = [
  ...getAllRegions().map((r) => {
    const name = r.region.replace(/^\d+[bB]?\s*-\s*/, "");
    return { name, id: nameToId(name), pokemons: r.pokemons, type: "region" as const };
  }),
  ...getRegionalForms().map((f) => {
    const label = FORM_LABELS[f.form] ?? f.form;
    return { name: label, id: nameToId(label), pokemons: f.pokemons, type: "form" as const, formKey: f.form };
  }),
];

const REGION_SECTIONS = ALL_SECTIONS.filter((s) => s.type === "region");
const FORM_SECTIONS   = ALL_SECTIONS.filter((s) => s.type === "form");

interface PublicShinydexProps {
  ownerCaughtIds: string[];
  viewerCaughtIds: string[] | null;
  hunterName: string;
}

export function PublicShinydex({ ownerCaughtIds, viewerCaughtIds, hunterName }: PublicShinydexProps) {
  const [showForms, setShowForms]                   = useState(false);
  const [searchQuery, setSearchQuery]               = useState("");
  const [columnsPerRow, setColumnsPerRow]           = useState(12);
  const [collapsedSections, setCollapsedSections]   = useState<Set<string>>(new Set());
  const [compareMode, setCompareMode]               = useState(false);

  useEffect(() => {
    if (window.innerWidth < 768) setColumnsPerRow(9);
  }, []);

  const ownerSet  = useMemo(() => new Set(ownerCaughtIds), [ownerCaughtIds]);
  const viewerSet = useMemo(() => (viewerCaughtIds ? new Set(viewerCaughtIds) : null), [viewerCaughtIds]);

  const gridConfig  = GRID_CONFIG[columnsPerRow] ?? GRID_CONFIG[12];
  const sliderIndex = SLIDER_VALUES.indexOf(columnsPerRow);

  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const filteredSections = useMemo(
    () =>
      ALL_SECTIONS.map((s) => ({
        ...s,
        pokemons: searchQuery.trim()
          ? s.pokemons.filter((p) => {
              const q = normalize(searchQuery);
              return normalize(p.name).includes(q) || p.id.split("-")[0].includes(searchQuery.trim());
            })
          : s.pokemons,
      })).filter((s) => s.pokemons.length > 0),
    [searchQuery]
  );

  const displayedSections = useMemo(
    () => filteredSections.filter((s) => (showForms ? s.type === "form" : s.type === "region")),
    [filteredSections, showForms]
  );

  const toggleSection = (name: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const scrollToSection = (id: string, isForm: boolean) => {
    if (isForm !== showForms) setShowForms(isForm);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  // Stats comparaison
  const compareStats = useMemo(() => {
    if (!compareMode || !viewerSet || !viewerCaughtIds) return null;
    let both = 0, ownerOnly = 0, viewerOnly = 0;
    for (const id of ownerCaughtIds) {
      if (viewerSet.has(id)) both++;
      else ownerOnly++;
    }
    for (const id of viewerCaughtIds) {
      if (!ownerSet.has(id)) viewerOnly++;
    }
    return { both, ownerOnly, viewerOnly };
  }, [compareMode, viewerSet, ownerCaughtIds, viewerCaughtIds, ownerSet]);

  return (
    <div className="space-y-4">
      {/* Chips régions */}
      <div className="flex flex-wrap gap-1.5">
        {REGION_SECTIONS.map((s) => {
          const caught = s.pokemons.filter((p) => ownerSet.has(p.id)).length;
          const total  = s.pokemons.length;
          const pct    = total > 0 ? Math.round((caught / total) * 100) : 0;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id, false)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/50 hover:bg-muted transition-all hover:scale-105"
            >
              <span className="text-foreground/80">{s.name}</span>
              <span className={
                pct === 100 ? "text-yellow-400 font-bold"
                : pct >= 50  ? "text-primary"
                : pct > 0    ? "text-primary/70"
                :              "text-muted-foreground/50"
              }>{caught}/{total} ({pct}%)</span>
            </button>
          );
        })}
      </div>

      {/* Chips formes */}
      <div className="flex flex-wrap gap-1.5">
        {FORM_SECTIONS.map((s) => {
          const caught = s.pokemons.filter((p) => ownerSet.has(p.id)).length;
          const total  = s.pokemons.length;
          const pct    = total > 0 ? Math.round((caught / total) * 100) : 0;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id, true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/30 hover:bg-muted/60 border border-border/50 transition-all hover:scale-105"
            >
              <span>{s.name}</span>
              <span className={
                pct === 100 ? "text-yellow-400 font-bold"
                : pct >= 50  ? "text-primary"
                : pct > 0    ? "text-primary/70"
                :              "text-muted-foreground/50"
              }>{caught}/{total} ({pct}%)</span>
            </button>
          );
        })}
      </div>

      {/* Barre de contrôle */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl border border-border/40 bg-muted/10">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un Pokémon..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-background/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
          <span>Grille</span>
          <input
            type="range"
            min={0}
            max={SLIDER_VALUES.length - 1}
            step={1}
            value={sliderIndex === -1 ? 2 : sliderIndex}
            onChange={(e) => setColumnsPerRow(SLIDER_VALUES[parseInt(e.target.value)])}
            className="w-24 accent-primary"
          />
          <span className="tabular-nums w-4">{columnsPerRow}</span>
        </div>
        {viewerCaughtIds !== null && (
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all shrink-0 cursor-pointer ${
              compareMode
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/30 border-border/50 hover:border-border hover:bg-muted/60"
            }`}
          >
            <GitCompare className="h-4 w-4" />
            Comparer
          </button>
        )}
      </div>

      {/* Stats de comparaison */}
      {compareMode && compareStats && (
        <div className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-xl bg-muted/20 border border-border/30 text-sm">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Comparaison :</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block shrink-0" />
            <span className="font-bold text-green-400">{compareStats.both}</span>
            <span className="text-muted-foreground">en commun</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block shrink-0" />
            <span className="font-bold text-primary">{compareStats.ownerOnly}</span>
            <span className="text-muted-foreground">seulement {hunterName}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shrink-0" />
            <span className="font-bold text-amber-400">{compareStats.viewerOnly}</span>
            <span className="text-muted-foreground">seulement toi</span>
          </span>
        </div>
      )}

      {/* Sections grille */}
      <div className="space-y-2">
        {displayedSections.map((section, index) => {
          const isCollapsed   = collapsedSections.has(section.name);
          const sectionCaught = section.pokemons.filter((p) => ownerSet.has(p.id)).length;
          const sectionTotal  = section.pokemons.length;
          const isComplete    = sectionCaught === sectionTotal;

          return (
            <div key={section.id} id={section.id}>
              {index > 0 && !isCollapsed && <div className="h-px bg-border/30 my-4" />}

              <button
                type="button"
                onClick={() => toggleSection(section.name)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-muted/40 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  {isCollapsed
                    ? <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    : <ChevronDown  className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  }
                  <h2 className="text-lg font-heading text-primary">{section.name}</h2>
                </div>
                <span className={`text-sm font-medium tabular-nums ${isComplete ? "text-yellow-400" : "text-muted-foreground"}`}>
                  {isComplete && <Star className="inline h-3.5 w-3.5 fill-yellow-400 mr-1 -mt-0.5" />}
                  {sectionCaught} / {sectionTotal}
                </span>
              </button>

              {!isCollapsed && (
                <div
                  className={`grid ${gridConfig.gap} mt-4 mb-6`}
                  style={{ gridTemplateColumns: `repeat(${columnsPerRow}, minmax(0, 1fr))` }}
                >
                  {section.pokemons.map((pokemon) => (
                    <PublicPokemonCard
                      key={pokemon.id}
                      pokemon={pokemon}
                      ownerCaught={ownerSet.has(pokemon.id)}
                      viewerCaught={viewerSet ? viewerSet.has(pokemon.id) : null}
                      compareMode={compareMode}
                      fontSize={gridConfig.fontSize}
                      padding={gridConfig.padding}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
