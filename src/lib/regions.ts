/**
 * Régions sélectionnables comme « région favorite ».
 * La valeur stockée en base est la clé (ex : "kanto").
 */
export const FAVORITE_REGIONS = [
  { value: "kanto", label: "Kanto", gen: "Gén. I" },
  { value: "johto", label: "Johto", gen: "Gén. II" },
  { value: "hoenn", label: "Hoenn", gen: "Gén. III" },
  { value: "sinnoh", label: "Sinnoh", gen: "Gén. IV" },
  { value: "unys", label: "Unys", gen: "Gén. V" },
  { value: "kalos", label: "Kalos", gen: "Gén. VI" },
  { value: "alola", label: "Alola", gen: "Gén. VII" },
  { value: "galar", label: "Galar", gen: "Gén. VIII" },
  { value: "hisui", label: "Hisui", gen: "Lég. Arceus" },
  { value: "paldea", label: "Paldea", gen: "Gén. IX" },
] as const;

export type FavoriteRegionKey = (typeof FAVORITE_REGIONS)[number]["value"];

export const FAVORITE_REGION_KEYS = FAVORITE_REGIONS.map((r) => r.value) as [
  FavoriteRegionKey,
  ...FavoriteRegionKey[],
];

/**
 * Ramène une valeur de région vers sa clé canonique.
 * Gère l'ancien format enregistré par l'onboarding ("1 - KANTO", "8B - HISUI").
 */
export function normalizeRegionKey(value: string | null | undefined): FavoriteRegionKey | null {
  if (!value) return null;
  const key = value
    .replace(/^\d+[a-z]?\s*-\s*/i, "")
    .trim()
    .toLowerCase();
  return FAVORITE_REGION_KEYS.includes(key as FavoriteRegionKey)
    ? (key as FavoriteRegionKey)
    : null;
}

export function getRegionLabel(value: string | null | undefined): string | null {
  const key = normalizeRegionKey(value);
  return key ? (FAVORITE_REGIONS.find((r) => r.value === key)?.label ?? null) : null;
}
