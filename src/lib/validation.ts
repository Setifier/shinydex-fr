import { z } from "zod";
import { isValidPokemonId } from "@/lib/pokemon-data";
import { FAVORITE_REGION_KEYS } from "@/lib/regions";
import { PRONOUNS_VALUES } from "@/lib/pronouns";
import { COUNTRIES } from "@/lib/countries";
import { POKEMON_GAMES } from "@/lib/pokemon-games";
import { BIO_PHRASES } from "@/lib/bio-phrases";
import { AVATARS } from "@/lib/avatars";
import { AVATAR_BACKGROUNDS, DEFAULT_AVATAR_BACKGROUND } from "@/lib/avatar-backgrounds";
import { VALID_SHINYDEX_DESIGNS } from "@/lib/shinydex-designs";

const COUNTRY_CODES = new Set(COUNTRIES.map((c) => c.code));
const GAME_IDS = new Set(POKEMON_GAMES.map((g) => g.id));
const BIO_PHRASE_IDS = new Set(BIO_PHRASES.map((p) => p.id));
const AVATAR_PATHS = new Set<string>(AVATARS.map((a) => a.path));
// La couleur par défaut (hors palette) reste valide pour qui ne choisit pas de fond
const AVATAR_BACKGROUND_HEXES = new Set<string>([
  ...AVATAR_BACKGROUNDS.map((b) => b.hex),
  DEFAULT_AVATAR_BACKGROUND,
]);
const DESIGNS = new Set<string>(VALID_SHINYDEX_DESIGNS);

export const idSchema = z.uuid({ message: "Identifiant invalide" });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email({ message: "Adresse mail invalide" }));

export const pokemonIdSchema = z
  .string()
  .max(40)
  .refine(isValidPokemonId, { message: "Pokémon invalide" });

export const regionKeySchema = z.enum(FAVORITE_REGION_KEYS, { message: "Région invalide" });

export const pronounsSchema = z.enum(PRONOUNS_VALUES, { message: "Pronoms invalides" });

export const countryCodeSchema = z
  .string()
  .refine((v) => COUNTRY_CODES.has(v), { message: "Pays invalide" });

export const gameIdSchema = z
  .string()
  .refine((v) => GAME_IDS.has(v), { message: "Jeu invalide" });

export const biographySchema = z
  .array(z.string().refine((v) => BIO_PHRASE_IDS.has(v), { message: "Phrase invalide" }))
  .max(2, { message: "2 phrases maximum" })
  .refine((ids) => new Set(ids).size === ids.length, { message: "Phrases en double" });

export const avatarSchema = z
  .string()
  .refine((v) => AVATAR_PATHS.has(v), { message: "Avatar invalide" });

export const avatarBackgroundSchema = z
  .string()
  .refine((v) => AVATAR_BACKGROUND_HEXES.has(v), { message: "Couleur de fond invalide" });

export const shinydexDesignSchema = z
  .string()
  .refine((v) => DESIGNS.has(v), { message: "Design invalide" });

/** Premier message d'erreur lisible d'une validation Zod */
export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Données invalides";
}
