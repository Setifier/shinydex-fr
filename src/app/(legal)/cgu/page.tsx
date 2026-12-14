import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage, LegalSection } from "@/components/legal/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation — Shinydex",
  description: "Conditions générales d'utilisation du site Shinydex.",
};

export default function CguPage() {
  return (
    <LegalPage title="Conditions générales d'utilisation">
      <p>
        Les présentes conditions générales d&apos;utilisation (CGU) encadrent l&apos;accès et
        l&apos;utilisation du site {SITE.name}. La création d&apos;un compte vaut acceptation pleine
        et entière de ces conditions.
      </p>

      <LegalSection title="1. Objet du service">
        <p>
          {SITE.name} est un site gratuit et communautaire permettant de consulter les Pokémon
          chromatiques, de suivre sa propre collection, de partager un profil public et de se
          comparer à d&apos;autres dresseurs. Le site est un projet de fans, non officiel, sans
          lien avec Nintendo, Creatures Inc., GAME FREAK inc. ou The Pokémon Company.
        </p>
      </LegalSection>

      <LegalSection title="2. Accès et inscription">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            L&apos;inscription est ouverte aux personnes de 15 ans et plus. Les mineurs de moins de
            15 ans doivent obtenir l&apos;accord d&apos;un parent avant de créer un compte.
          </li>
          <li>Vous vous engagez à fournir une adresse email valide dont vous êtes titulaire.</li>
          <li>Un seul compte par personne est autorisé.</li>
          <li>
            Vous êtes responsable de la confidentialité de votre mot de passe et des actions
            effectuées depuis votre compte.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Nom de dresseur et comportement">
        <p>
          Le nom de dresseur est public. Il ne doit pas être injurieux, discriminatoire, à caractère
          sexuel, ni usurper l&apos;identité d&apos;une autre personne ou d&apos;une marque. De
          manière générale, vous vous engagez à utiliser le site dans le respect de la loi et des
          autres membres : pas de harcèlement, de spam, de tentative d&apos;accès non autorisé ou
          d&apos;utilisation automatisée abusive.
        </p>
      </LegalSection>

      <LegalSection title="4. Modération, suspension et suppression">
        <p>
          En cas de manquement aux présentes CGU, l&apos;éditeur peut modifier un nom de dresseur
          inapproprié, suspendre ou supprimer le compte concerné, sans préavis lorsque la gravité des
          faits le justifie. Vous pouvez à tout moment supprimer votre compte depuis{" "}
          <Link href="/settings/compte" className="text-primary underline underline-offset-2 hover:no-underline">
            Paramètres › Mon compte
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="5. Propriété intellectuelle">
        <p>
          Les marques, noms et visuels Pokémon appartiennent à leurs détenteurs respectifs. Le code et
          les éléments graphiques propres au site appartiennent à leur auteur. Vous ne pouvez pas
          reproduire ou exploiter le contenu du site à des fins commerciales.
        </p>
      </LegalSection>

      <LegalSection title="6. Disponibilité et responsabilité">
        <p>
          Le service est fourni gratuitement, « en l&apos;état ». L&apos;éditeur s&apos;efforce de le
          maintenir accessible et exact, sans pouvoir le garantir : interruptions, maintenances ou
          erreurs dans les données Pokémon peuvent survenir. L&apos;éditeur ne saurait être tenu
          responsable d&apos;une perte de données de collection ; vous pouvez exporter vos données à
          tout moment depuis vos paramètres.
        </p>
      </LegalSection>

      <LegalSection title="7. Données personnelles">
        <p>
          Le traitement de vos données est décrit dans la{" "}
          <Link href="/confidentialite" className="text-primary underline underline-offset-2 hover:no-underline">
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="8. Modification des CGU">
        <p>
          Les CGU peuvent être modifiées pour suivre l&apos;évolution du service ou de la loi. En cas
          de changement important, vous en serez informé sur le site. La poursuite de
          l&apos;utilisation du service vaut acceptation des nouvelles conditions.
        </p>
      </LegalSection>

      <LegalSection title="9. Droit applicable et contact">
        <p>
          Les présentes CGU sont soumises au droit français. En cas de litige, une solution amiable
          sera recherchée avant toute action. Pour toute question : <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
