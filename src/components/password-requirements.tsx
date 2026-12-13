"use client";

import { Check, X } from "lucide-react";

const rules = [
  { label: "Au moins 8 caractères",          test: (p: string) => p.length >= 8 },
  { label: "Au moins une majuscule",          test: (p: string) => /[A-Z]/.test(p) },
  { label: "Au moins un chiffre",             test: (p: string) => /\d/.test(p) },
  { label: "Au moins un caractère spécial",   test: (p: string) => /[^a-zA-Z0-9]/.test(p) },
];

interface PasswordRequirementsProps {
  password: string;
  visible: boolean;
}

export const PasswordRequirements = ({ password, visible }: PasswordRequirementsProps) => {
  if (!visible) return null;

  return (
    <ul className="space-y-1.5 text-sm rounded-lg border border-border bg-muted/30 px-4 py-3">
      {rules.map((rule) => {
        const passed = rule.test(password);
        return (
          <li key={rule.label} className="flex items-center gap-2">
            {passed ? (
              <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            )}
            <span className={passed ? "text-green-500" : "text-muted-foreground"}>
              {rule.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
};
