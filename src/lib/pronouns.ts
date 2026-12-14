export const PRONOUNS_OPTIONS = [
  { value: "il/lui", label: "il / lui" },
  { value: "elle", label: "elle / la" },
  { value: "iel", label: "iel / ellui" },
  { value: "non-specifie", label: "Non précisé" },
] as const;

export type PronounsValue = (typeof PRONOUNS_OPTIONS)[number]["value"];

export const PRONOUNS_VALUES = PRONOUNS_OPTIONS.map((p) => p.value) as [
  PronounsValue,
  ...PronounsValue[],
];

/** Libellé à afficher publiquement (null si non précisé ou inconnu) */
export function getPronounsLabel(value: string | null | undefined): string | null {
  if (!value || value === "non-specifie") return null;
  return PRONOUNS_OPTIONS.find((p) => p.value === value)?.label ?? null;
}
