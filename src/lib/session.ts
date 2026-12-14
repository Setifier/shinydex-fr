import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/** Session de l'utilisateur courant (null si non connecté) */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
