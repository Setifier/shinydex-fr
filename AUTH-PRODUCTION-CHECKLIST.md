# Sécurité & conformité — Checklist production

> Dernière mise à jour : 2026-12-14

---

## Avant la mise en production

- [ ] **Variables d'environnement de production** (voir `.env.example`)
  - `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_TRUSTED_ORIGINS` → domaine de prod
  - `BETTER_AUTH_SECRET` → nouveau secret dédié à la prod (`openssl rand -base64 32`)
  - Redirect URIs OAuth (Google, Discord) configurées pour le domaine de prod
  - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (obligatoires en production)
- [ ] **Fournisseur d'emails transactionnels** avec domaine vérifié (SPF, DKIM, DMARC) → variables `SMTP_*` et `EMAIL_FROM`
- [ ] **Informations légales** à compléter dans `src/lib/site.ts` (éditeur, contact, régions des sous-traitants)
- [ ] **Crédits** des sprites, avatars et données à compléter dans `src/app/(legal)/credits/page.tsx`

---

## En place

### Authentification
- [x] Hachage Argon2id des mots de passe
- [x] Vérification d'email obligatoire, flux mot de passe oublié / réinitialisation
- [x] Connexion Google + Discord avec liaison de comptes
- [x] Rate limiting Upstash (fenêtre glissante) sur les routes HTTP **et** les Server Actions : connexion (par IP et par email), inscription, mot de passe oublié, réinitialisation, renvoi de vérification
- [x] IPv6 regroupées par préfixe /64 pour le rate limiting
- [x] Réponse identique au « mot de passe oublié » que le compte existe ou non
- [x] Adresses email jetables refusées à l'inscription
- [x] Règles de mot de passe : 8 caractères, majuscule, chiffre, caractère spécial
- [x] Sessions 30 jours, cookie HTTP-only
- [x] Rôles (USER, EDITOR, MODERATOR, STAR, ADMIN), admin auto via `ADMIN_EMAILS`
- [x] Middleware + vérification page + vérification action pour les routes admin
- [x] Un admin ne peut pas modifier son propre rôle

### Application
- [x] Validation Zod de toutes les entrées des Server Actions (identifiants, listes fermées, longueurs)
- [x] Limites anti-abus sur les mutations, recherches et demandes d'ami
- [x] Contrainte d'unicité du nom de dresseur en base
- [x] En-têtes de sécurité : CSP, HSTS (prod), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP
- [x] Emails : données échappées, version texte, fournisseur SMTP configurable
- [x] Dépendances à jour des correctifs de sécurité (Next 15.5.29, better-auth 1.7, nodemailer 10)

### RGPD
- [x] Mentions légales, CGU, politique de confidentialité, crédits
- [x] Acceptation des CGU obligatoire et horodatée (onboarding, couvre aussi Google/Discord)
- [x] Mention d'âge : 15 ans ou accord parental
- [x] Export des données (JSON) depuis Paramètres › Mon compte
- [x] Suppression définitive du compte (cascade sur toutes les données)
- [x] Cookies strictement nécessaires uniquement (pas de bannière requise)

---

## Après le lancement

- [ ] Migrations Prisma versionnées (remplacer `db push`)
- [ ] Monitoring d'erreurs (Sentry ou équivalent)
- [ ] Changement de mot de passe et d'email depuis les paramètres
- [ ] Page de gestion des sessions actives
- [ ] 2FA
- [ ] Héberger les drapeaux localement (supprimer l'appel à flagcdn.com)
- [ ] Next 16 et Prisma 7 (vulnérabilités résiduelles limitées aux outils de build)
