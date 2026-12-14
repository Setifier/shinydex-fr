import type { Metadata } from "next";
import { ContactEmail, LegalPage, LegalSection, Value } from "@/components/legal/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Crédits — Shinydex",
  description: "Sources et crédits des contenus utilisés sur Shinydex.",
};

export default function CreditsPage() {
  return (
    <LegalPage title="Crédits">
      <LegalSection title="Pokémon">
        <p>
          Pokémon et tous les noms, personnages et visuels associés sont des marques et créations de
          © Nintendo, Creatures Inc., GAME FREAK inc. et The Pokémon Company. {SITE.name} est un
          site de fans non officiel.
        </p>
      </LegalSection>

      <LegalSection title="Images et données">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Sprites des Pokémon chromatiques :{" "}
            <Value>[À COMPLÉTER : source des sprites chromatiques]</Value>
          </li>
          <li>
            Illustrations des avatars de dresseurs :{" "}
            <Value>[À COMPLÉTER : source des illustrations d&apos;avatars]</Value>
          </li>
          <li>
            Descriptions, talents, tailles et poids :{" "}
            <Value>[À COMPLÉTER : source des données du Pokédex]</Value>
          </li>
          <li>
            Drapeaux :{" "}
            <a href="https://flagpedia.net" className="text-primary underline underline-offset-2 hover:no-underline" rel="noopener noreferrer" target="_blank">
              Flagpedia.net
            </a>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Outils et ressources libres">
        <ul className="list-disc pl-5 space-y-2">
          <li>Polices Inter, Plus Jakarta Sans, Mochiy Pop One et Itim — SIL Open Font License</li>
          <li>Icônes Lucide — licence ISC</li>
          <li>Composants Radix UI et shadcn/ui — licence MIT</li>
        </ul>
      </LegalSection>

      <LegalSection title="Signaler un contenu">
        <p>
          Vous êtes l&apos;auteur d&apos;un contenu utilisé ici et souhaitez être crédité
          différemment ou demander son retrait ? Écrivez à <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
