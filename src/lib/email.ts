import nodemailer from "nodemailer";

/**
 * Envoi d'emails transactionnels via SMTP.
 * Le fournisseur se change uniquement par variables d'environnement
 * (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, EMAIL_FROM).
 * Les anciennes variables NODEMAILER_* restent acceptées (Gmail).
 */
const smtpUser = process.env.SMTP_USER ?? process.env.NODEMAILER_USER;
const smtpPassword = process.env.SMTP_PASSWORD ?? process.env.NODEMAILER_APP_PASSWORD;
const smtpPort = Number(process.env.SMTP_PORT ?? 465);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "smtp.gmail.com",
  port: smtpPort,
  secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : smtpPort === 465,
  auth: { user: smtpUser, pass: smtpPassword },
});

const FROM = process.env.EMAIL_FROM ?? `"Shinydex" <${smtpUser}>`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout({ title, intro, cta, url, outro }: {
  title: string;
  intro: string;
  cta: string;
  url: string;
  outro: string;
}): string {
  const safeUrl = escapeHtml(url);
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
      <h2 style="color: #399ab4;">${escapeHtml(title)}</h2>
      <p>${escapeHtml(intro)}</p>
      <a href="${safeUrl}" style="display: inline-block; padding: 12px 24px; background-color: #399ab4; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">
        ${escapeHtml(cta)}
      </a>
      <p style="margin-top: 16px; font-size: 13px; color: #6b7280;">
        Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br />
        <span style="word-break: break-all;">${safeUrl}</span>
      </p>
      <p style="margin-top: 24px; font-size: 13px; color: #6b7280;">${escapeHtml(outro)}</p>
    </div>
  `;
}

async function sendEmail({ to, subject, html, text }: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  await transporter.sendMail({ from: FROM, to, subject, html, text });
}

export async function sendVerificationEmail(to: string, url: string) {
  await sendEmail({
    to,
    subject: "Vérifiez votre adresse email — Shinydex",
    html: layout({
      title: "Bienvenue sur Shinydex !",
      intro: "Cliquez sur le bouton ci-dessous pour vérifier votre adresse email et activer votre compte.",
      cta: "Vérifier mon email",
      url,
      outro: "Si vous n'avez pas créé de compte, ignorez simplement cet email.",
    }),
    text: `Bienvenue sur Shinydex !\n\nVérifiez votre adresse email en ouvrant ce lien :\n${url}\n\nSi vous n'avez pas créé de compte, ignorez cet email.`,
  });
}

export async function sendPasswordResetEmail(to: string, url: string) {
  await sendEmail({
    to,
    subject: "Réinitialiser votre mot de passe — Shinydex",
    html: layout({
      title: "Réinitialisation de mot de passe",
      intro: "Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.",
      cta: "Réinitialiser mon mot de passe",
      url,
      outro: "Si vous n'avez pas fait cette demande, ignorez cet email : votre mot de passe reste inchangé.",
    }),
    text: `Réinitialisation de mot de passe\n\nOuvrez ce lien pour choisir un nouveau mot de passe :\n${url}\n\nSi vous n'avez pas fait cette demande, ignorez cet email.`,
  });
}
