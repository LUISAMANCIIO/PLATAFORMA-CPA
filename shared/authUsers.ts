import { AppUser } from "../src/types";

const DEFAULT_AUTH_DOMAIN = "plataformacpa.local";

export function getAuthEmailDomain() {
  const viteDomain = typeof import.meta !== "undefined" ? import.meta.env?.VITE_AUTH_EMAIL_DOMAIN : undefined;
  const processDomain = typeof process !== "undefined" ? process.env?.AUTH_EMAIL_DOMAIN || process.env?.VITE_AUTH_EMAIL_DOMAIN : undefined;
  return (viteDomain || processDomain || DEFAULT_AUTH_DOMAIN).trim().toLowerCase();
}

export function normalizeUsername(username: string) {
  return username.trim().toLowerCase().replace(/\s+/g, ".");
}

export function usernameToEmail(username: string, authDomain = getAuthEmailDomain()) {
  return `${normalizeUsername(username)}@${authDomain}`;
}

export function emailToUsername(email: string, authDomain = getAuthEmailDomain()) {
  const normalizedEmail = email.trim().toLowerCase();
  const suffix = `@${authDomain}`;

  if (normalizedEmail.endsWith(suffix)) {
    return normalizedEmail.slice(0, -suffix.length);
  }

  return normalizedEmail.split("@")[0] || normalizedEmail;
}

export function mapAuthUserToAppUser(user: any, authDomain = getAuthEmailDomain()): AppUser {
  const username = user?.user_metadata?.username || emailToUsername(user?.email || "", authDomain);

  return {
    id: user.id,
    username,
    email: user.email || usernameToEmail(username, authDomain),
    password: "",
    role: user?.app_metadata?.role === "admin" ? "admin" : "estudante",
    displayName: user?.user_metadata?.display_name || username,
    active: !user?.deleted_at && !user?.banned_until,
    createdAt: user?.created_at,
    updatedAt: user?.updated_at,
  };
}
