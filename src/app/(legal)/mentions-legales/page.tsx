import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage, LegalSection, Value } from "@/components/legal/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales — Shinydex",
  description: "Mentions légales du site Shinydex.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales">
      <p>
        Conformément à l&apos;article 6 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans
        l&apos;économie numérique (LCEN), voici les informations relatives à l&apos;éditeur et à
        l&apos;hébergeur du site <strong>{SITE.name}</strong> (<Value>{SITE.url}</Value>).
      </p>

      <LegalSection title="Éditeur du site">
        <ul className="list-disc pl-5 space-y-1">
          <li>Éditeur : <Value>{SITE.publisher.name}</Value></li>
          <li>Statut : {SITE.publisher.status}</li>
          <li>Adresse : <Value>{SITE.publisher.address}</Value></li>
          <li>Directeur de la publication : <Value>{SITE.publisher.publicationDirector}</Value></li>
          <li>Contact : <ContactEmail /></li>
        </ul>
      </LegalSection>

      <LegalSection title="Hébergeur">
        <ul className="list-disc pl-5 space-y-1">
          <li>{SITE.host.name}</li>
          <li>{SITE.host.address}</li>
          <li>
            Site :{" "}
            <a href={SITE.host.website} className="text-primary underline underline-offset-2 hover:no-underline" rel="noopener noreferrer" target="_blank">
              {SITE.host.website}
            </a>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          {SITE.name} est un site de fans, non officiel et sans but commercial. Il n&apos;est ni
          affilié, ni soutenu, ni approuvé par Nintendo, Creatures Inc., GAME FREAK inc. ou The
          Pokémon Company.
        </p>
        <p>
          Pokémon, les noms des Pokémon, leurs illustrations et toutes les marques associées sont la
          propriété de leurs détenteurs respectifs : © Nintendo, Creatures Inc., GAME FREAK inc.,
          The Pokémon Company. Ces éléments sont utilisés à des fins d&apos;information et de
          collection, sans revendication de droits.
        </p>
        <p>
          Le code, la mise en page et les éléments graphiques propres au site restent la propriété de
          leur auteur. Le détail des sources figure sur la page{" "}
          <Link href="/credits" className="text-primary underline underline-offset-2 hover:no-underline">Crédits</Link>.
        </p>
        <p>
          Si vous êtes titulaire de droits et estimez qu&apos;un contenu porte atteinte à ceux-ci,
          contactez-nous à <ContactEmail /> : il sera retiré dans les meilleurs délais.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Le traitement de vos données est détaillé dans la{" "}
          <Link href="/confidentialite" className="text-primary underline underline-offset-2 hover:no-underline">
            politique de confidentialité
          </Link>
          . L&apos;utilisation du site est régie par les{" "}
          <Link href="/cgu" className="text-primary underline underline-offset-2 hover:no-underline">
            conditions générales d&apos;utilisation
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
