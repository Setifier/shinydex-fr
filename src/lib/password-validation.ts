export const PASSWORD_RULES = {
  minLength: 8,
  requireUppercase: true,
  requireDigit: true,
  requireSpecialChar: true,
} as const;

export function validatePassword(password: string): string | null {
  if (password.length < PASSWORD_RULES.minLength)
    return `Le mot de passe doit contenir au moins ${PASSWORD_RULES.minLength} caractères`;
  if (!/[A-Z]/.test(password))
    return "Le mot de passe doit contenir au moins une majuscule";
  if (!/\d/.test(password))
    return "Le mot de passe doit contenir au moins un chiffre";
  if (!/[^a-zA-Z0-9]/.test(password))
    return "Le mot de passe doit contenir au moins un caractère spécial";
  return null;
}
