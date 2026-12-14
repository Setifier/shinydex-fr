/**
 * Domaines d'adresses email jetables refusés à l'inscription.
 * Liste volontairement ciblée sur les services les plus utilisés ;
 * à compléter si de nouveaux domaines apparaissent dans les inscriptions.
 */
const DISPOSABLE_DOMAINS = new Set([
  // Yopmail et alias
  "yopmail.com", "yopmail.fr", "yopmail.net", "cool.fr.nf", "jetable.fr.nf",
  "courriel.fr.nf", "moncourrier.fr.nf", "monemail.fr.nf", "monmail.fr.nf",
  "nospam.ze.tc", "nomail.xl.cx", "mega.zik.dj", "speed.1s.fr",
  // Services français
  "jetable.org", "jetable.com", "jetable.net", "mail-temporaire.fr",
  "mail-temporaire.com", "trash-mail.com", "trashmail.fr", "email-jetable.fr",
  "spamfree24.org", "link2mail.net",
  // Mailinator et alias
  "mailinator.com", "mailinator.net", "mailinator2.com", "mailinater.com",
  "notmailinator.com", "reallymymail.com", "sogetthis.com", "spamherelots.com",
  "suremail.info", "thisisnotmyrealemail.com", "binkmail.com", "bobmail.info",
  "chammy.info", "devnullmail.com", "letthemeatspam.com", "mailinator.us",
  // Guerrilla Mail
  "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "guerrillamail.biz",
  "guerrillamail.de", "guerrillamail.info", "guerrillamailblock.com", "sharklasers.com",
  "grr.la", "pokemail.net", "spam4.me",
  // 10 Minute Mail et similaires
  "10minutemail.com", "10minutemail.net", "10minutemail.co.uk", "10minmail.com",
  "20minutemail.com", "20minutemail.it", "33mail.com", "minutemail.com",
  // Temp Mail
  "temp-mail.org", "temp-mail.io", "tempmail.com", "tempmail.net", "tempmail.dev",
  "tempmailo.com", "tempmail.plus", "tempail.com", "tempr.email", "tempinbox.com",
  "tmpmail.org", "tmpmail.net", "tmails.net", "temporary-mail.net", "emailtemporario.com.br",
  // TrashMail
  "trashmail.com", "trashmail.net", "trashmail.de", "trashmail.at", "trashmail.me",
  "trashmail.io", "trash-mail.at", "trashinbox.com", "kurzepost.de", "objectmail.com",
  "proxymail.eu", "rcpt.at", "wegwerfmail.de", "wegwerfmail.net", "wegwerfmail.org",
  // Divers très répandus
  "dispostable.com", "maildrop.cc", "mailnesia.com", "mailcatch.com", "mintemail.com",
  "mohmal.com", "mytemp.email", "getnada.com", "nada.email", "inboxkitten.com",
  "throwawaymail.com", "fakeinbox.com", "fakemail.net", "spambox.us", "spamgourmet.com",
  "mailnull.com", "emailondeck.com", "burnermail.io", "discard.email", "discardmail.com",
  "dropmail.me", "emltmp.com", "fexbox.org", "harakirimail.com", "incognitomail.org",
  "linshiyouxiang.net", "mail.tm", "mail7.io", "mailpoof.com", "mailsac.com",
  "moakt.com", "mvrht.net", "owlymail.com", "spamex.com", "tempmailaddress.com",
  "trbvm.com", "vomoto.com", "wwjmp.com", "yomail.info", "zetmail.com",
  "1secmail.com", "1secmail.net", "1secmail.org", "byom.de", "cuvox.de",
  "dayrep.com", "einrot.com", "fleckens.hu", "gustr.com", "jourrapide.com",
  "rhyta.com", "superrito.com", "teleworm.us", "armyspy.com",
]);

export function getEmailDomain(email: string): string {
  return email.trim().toLowerCase().split("@").pop() ?? "";
}

export function isDisposableEmail(email: string): boolean {
  const domain = getEmailDomain(email);
  if (!domain) return false;
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  // Sous-domaines d'un domaine jetable (ex : abc.yopmail.com)
  const parts = domain.split(".");
  for (let i = 1; i < parts.length - 1; i++) {
    if (DISPOSABLE_DOMAINS.has(parts.slice(i).join("."))) return true;
  }
  return false;
}
