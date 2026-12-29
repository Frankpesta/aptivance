// Rules for account details. Pure, so the forms use the same ones as the server.

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;
export const NAME_MAX = 80;

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Returns what to fix, or null when it is fine. The email link is the real test. */
export function emailProblem(email: string): string | null {
  const value = normaliseEmail(email);
  if (value === "") return "Enter your email.";
  if (value.length > 254 || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value)) {
    return "Enter an email like name@example.com.";
  }
  return null;
}

export function cleanName(name: string): string {
  return name.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function nameProblem(name: string): string | null {
  const value = cleanName(name);
  if (value.length < 2) return "Enter your full name.";
  if (value.length > NAME_MAX) return `Use ${NAME_MAX} characters or fewer.`;
  // Names are printed on certificates and in emails, so no control characters or tags
  if (/[\p{Cc}<>]/u.test(value)) return "Use letters, spaces, hyphens and apostrophes.";
  return null;
}

export function phoneProblem(phone: string): string | null {
  const digits = phone.replace(/\D/g, "").length;
  if (!/^\+?[\d\s()-]+$/.test(phone) || digits < 7 || digits > 15) {
    return "Enter a phone number with 7 to 15 digits, such as +234 803 000 0000.";
  }
  return null;
}

/** Length, and not built from the email. The server also checks a list of common passwords. */
export function passwordProblem(password: string, email: string): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (password.length > PASSWORD_MAX) return `Use ${PASSWORD_MAX} characters or fewer.`;
  const lower = password.toLowerCase();
  const address = normaliseEmail(email);
  const [local = ""] = address.split("@");
  if (address !== "" && (lower.includes(address) || (local.length >= 4 && lower.includes(local)))) {
    return "Choose a password that does not contain your email.";
  }
  return null;
}

export function searchTextFor(name: string, email: string): string {
  return `${name} ${email}`;
}
