/**
 * Informations légales et de contact du site.
 * Les valeurs entre crochets « [À COMPLÉTER : …] » sont des placeholders
 * affichés en surbrillance sur les pages légales tant qu'ils ne sont pas remplis.
 */
export const SITE = {
  name: "Shinydex",
  url: "[À COMPLÉTER : URL du site, ex. https://shinydex.fr]",
  contactEmail: "[À COMPLÉTER : email de contact, ex. contact@shinydex.fr]",
  legalUpdatedAt: "14 décembre 2026",

  publisher: {
    /** Nom et prénom, ou pseudonyme si l'éditeur est un particulier non professionnel */
    name: "[À COMPLÉTER : nom de l'éditeur]",
    status: "Particulier, site non commercial",
    /** Laisser tel quel pour un particulier : l'adresse est communiquée à l'hébergeur (art. 6 LCEN) */
    address: "[À COMPLÉTER : adresse postale, ou mention « communiquée à l'hébergeur »]",
    publicationDirector: "[À COMPLÉTER : directeur de la publication]",
  },

  host: {
    name: "Vercel Inc.",
    address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    website: "https://vercel.com",
  },

  /** Sous-traitants traitant des données personnelles (politique de confidentialité) */
  processors: [
    {
      name: "Vercel Inc.",
      role: "Hébergement du site et des fonctions serveur",
      location: "[À COMPLÉTER : région d'hébergement Vercel]",
    },
    {
      name: "Neon Inc.",
      role: "Base de données (comptes, profils, collections)",
      location: "[À COMPLÉTER : région de la base Neon]",
    },
    {
      name: "Upstash Inc.",
      role: "Limitation du nombre de requêtes (sécurité anti-abus)",
      location: "[À COMPLÉTER : région de la base Upstash]",
    },
    {
      name: "[À COMPLÉTER : fournisseur d'emails, ex. Google (Gmail) ou Resend]",
      role: "Envoi des emails de vérification et de réinitialisation",
      location: "[À COMPLÉTER : localisation]",
    },
  ],
} as const;

export function isPlaceholder(value: string): boolean {
  return value.startsWith("[À COMPLÉTER");
}
