import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalPage, LegalSection, Value } from "@/components/legal/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Shinydex",
  description: "Comment Shinydex collecte, utilise et protège vos données personnelles.",
};

export default function ConfidentialitePage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Cette politique explique quelles données personnelles {SITE.name} collecte, pourquoi, combien
        de temps elles sont conservées et comment exercer vos droits, conformément au Règlement
        général sur la protection des données (RGPD) et à la loi Informatique et Libertés.
      </p>

      <LegalSection title="Responsable du traitement">
        <p>
          Le responsable du traitement est <Value>{SITE.publisher.name}</Value>, éditeur du site.
          Pour toute question relative à vos données : <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Compte</strong> : adresse email, mot de passe (stocké uniquement sous forme
            chiffrée par hachage Argon2id, jamais en clair), date de création du compte.
          </li>
          <li>
            <strong>Connexion via Google ou Discord</strong> : identifiant du compte, adresse email,
            nom et photo de profil transmis par le fournisseur.
          </li>
          <li>
            <strong>Profil</strong> : nom de dresseur, jour et mois d&apos;anniversaire (sans
            l&apos;année), pronoms, pays, biographie, Pokémon, région et jeu favoris, avatar.
          </li>
          <li>
            <strong>Activité</strong> : Pokémon de votre collection et date d&apos;ajout, demandes et
            liens d&apos;amitié, préférences d&apos;affichage.
          </li>
          <li>
            <strong>Sécurité</strong> : adresse IP et navigateur (user-agent) associés à chaque
            session de connexion ; adresse IP ou email utilisés de façon temporaire pour limiter les
            tentatives abusives.
          </li>
        </ul>
        <p>
          Aucune donnée n&apos;est utilisée à des fins publicitaires, revendue ou cédée à des tiers.
        </p>
      </LegalSection>

      <LegalSection title="Finalités et bases légales">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Fournir le service</strong> (compte, Shinydex, profil public, amis) : exécution
            du contrat que constituent les{" "}
            <Link href="/cgu" className="text-primary underline underline-offset-2 hover:no-underline">CGU</Link>{" "}
            (art. 6.1.b RGPD).
          </li>
          <li>
            <strong>Sécuriser le site</strong> (prévention des abus, des intrusions et du spam) :
            intérêt légitime de l&apos;éditeur (art. 6.1.f RGPD).
          </li>
          <li>
            <strong>Envoyer les emails transactionnels</strong> (vérification de l&apos;adresse,
            réinitialisation du mot de passe) : exécution du contrat. Aucun email promotionnel
            n&apos;est envoyé.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Visibilité de votre profil">
        <p>
          Votre nom de dresseur, votre avatar, votre collection et les informations de profil que vous
          choisissez d&apos;afficher sont visibles publiquement sur votre page de dresseur. Votre
          adresse email n&apos;est jamais affichée. Vous pouvez masquer vos favoris depuis les
          paramètres de votre profil.
        </p>
      </LegalSection>

      <LegalSection title="Durées de conservation">
        <ul className="list-disc pl-5 space-y-2">
          <li>Données du compte et du profil : jusqu&apos;à la suppression du compte.</li>
          <li>Sessions de connexion (IP, navigateur) : 30 jours maximum.</li>
          <li>Liens de vérification et de réinitialisation : jusqu&apos;à leur expiration.</li>
          <li>Compteurs anti-abus : quelques minutes à une heure.</li>
        </ul>
        <p>
          La suppression du compte efface immédiatement et définitivement l&apos;ensemble des données
          associées.
        </p>
      </LegalSection>

      <LegalSection title="Sous-traitants et transferts hors de l'Union européenne">
        <p>Les prestataires suivants traitent des données pour le compte de l&apos;éditeur :</p>
        <ul className="list-disc pl-5 space-y-2">
          {SITE.processors.map((p) => (
            <li key={p.role}>
              <Value>{p.name}</Value> — {p.role} (<Value>{p.location}</Value>)
            </li>
          ))}
          <li>Google et Discord — uniquement si vous choisissez de vous connecter avec ces services.</li>
          <li>
            Flagpedia (flagcdn.com) — affichage des drapeaux de pays ; votre adresse IP est transmise
            lors du chargement de ces images.
          </li>
        </ul>
        <p>
          Certains de ces prestataires sont établis aux États-Unis. Les transferts sont encadrés par
          le Data Privacy Framework UE–États-Unis ou par les clauses contractuelles types de la
          Commission européenne.
        </p>
      </LegalSection>

      <LegalSection title="Cookies et stockage local">
        <p>
          {SITE.name} n&apos;utilise que des cookies strictement nécessaires à son fonctionnement,
          qui ne requièrent pas votre consentement :
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>cookie de session, pour vous maintenir connecté (30 jours maximum) ;</li>
          <li>cookie d&apos;étape d&apos;inscription, pour reprendre la création de compte (24 heures) ;</li>
          <li>stockage local du navigateur, pour mémoriser le thème clair ou sombre.</li>
        </ul>
        <p>Aucun cookie publicitaire ni outil de mesure d&apos;audience tiers n&apos;est utilisé.</p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de
          limitation, d&apos;opposition et de portabilité de vos données. Vous pouvez directement :
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>modifier votre profil depuis les paramètres ;</li>
          <li>
            télécharger l&apos;ensemble de vos données et supprimer votre compte depuis{" "}
            <Link href="/settings/compte" className="text-primary underline underline-offset-2 hover:no-underline">
              Paramètres › Mon compte
            </Link>
            .
          </li>
        </ul>
        <p>
          Pour toute autre demande, écrivez à <ContactEmail />. Une réponse vous sera apportée dans un
          délai d&apos;un mois. Si vous estimez que vos droits ne sont pas respectés, vous pouvez
          introduire une réclamation auprès de la CNIL (
          <a href="https://www.cnil.fr" className="text-primary underline underline-offset-2 hover:no-underline" rel="noopener noreferrer" target="_blank">
            www.cnil.fr
          </a>
          ).
        </p>
      </LegalSection>

      <LegalSection title="Mineurs">
        <p>
          L&apos;inscription est ouverte aux personnes de 15 ans et plus. Les mineurs de moins de
          15 ans doivent obtenir l&apos;accord d&apos;un titulaire de l&apos;autorité parentale avant
          de créer un compte (article 45 de la loi Informatique et Libertés). Un parent peut demander
          la suppression du compte de son enfant en écrivant à <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <p>
          Les échanges sont chiffrés (HTTPS), les mots de passe sont hachés avec Argon2id, les
          tentatives de connexion sont limitées et l&apos;accès aux données est restreint au strict
          nécessaire.
        </p>
      </LegalSection>

      <LegalSection title="Modifications">
        <p>
          Cette politique peut évoluer. En cas de changement important, vous en serez informé sur le
          site. La date de dernière mise à jour figure en haut de cette page.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
