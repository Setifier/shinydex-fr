"use client";

import Image from "next/image";
import type { Pokemon } from "@/types/pokemon";
import { getImagePath } from "@/lib/pokemon-data";

interface PublicPokemonCardProps {
  pokemon: Pokemon;
  ownerCaught: boolean;
  viewerCaught: boolean | null; // null = viewer non connecté ou profil propre
  compareMode: boolean;
  fontSize: string;
  padding: string;
}

export function PublicPokemonCard({
  pokemon,
  ownerCaught,
  viewerCaught,
  compareMode,
  fontSize,
  padding,
}: PublicPokemonCardProps) {
  const baseNumber = pokemon.id.split("-")[0];

  // En mode comparaison, on peut aussi afficher l'image si le viewer l'a capturé
  const showImage = compareMode ? (ownerCaught || !!viewerCaught) : ownerCaught;
  const imagePath = showImage ? getImagePath(pokemon.image) : "/assets/interro.png";

  let cardClass: string;
  let dotColor: string | null = null;

  if (compareMode && viewerCaught !== null) {
    if (ownerCaught && viewerCaught) {
      cardClass = "border-green-500/70 bg-green-950/20";
      dotColor = "bg-green-400";
    } else if (ownerCaught) {
      cardClass = "border-primary/60 bg-primary/10";
      dotColor = "bg-primary";
    } else if (viewerCaught) {
      cardClass = "border-amber-500/60 bg-amber-950/20";
      dotColor = "bg-amber-400";
    } else {
      cardClass = "border-border/15 opacity-35";
    }
  } else {
    cardClass = ownerCaught
      ? "border-primary/40 bg-muted/10"
      : "border-border/20 opacity-50";
  }

  return (
    <div className="group cursor-default">
      <div
        className={`relative aspect-square rounded-lg border-2 transition-all duration-200 overflow-hidden shadow-sm hover:shadow-lg hover:scale-105 ${cardClass}`}
      >
        <Image
          src={imagePath}
          alt={showImage ? pokemon.name : "???"}
          fill
          className={`object-contain ${padding} ${!showImage ? "translate-y-[6%] opacity-60" : ""}`}
          sizes="(max-width: 640px) 25vw, (max-width: 768px) 16vw, (max-width: 1024px) 12vw, 10vw"
        />

        <div className={`absolute top-1 left-1 bg-black/70 text-white ${fontSize} font-bold px-1.5 py-0.5 rounded`}>
          #{baseNumber}
        </div>

        {showImage && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent text-white text-center py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <p className={`${fontSize} font-semibold truncate px-1`}>{pokemon.name}</p>
          </div>
        )}

        {dotColor && (
          <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${dotColor}`} />
        )}
      </div>
    </div>
  );
}
