/** The token in a link from an email. Null when the link was cut short. */
export function readLinkToken(token: unknown): string | null {
  return typeof token === "string" && /^[0-9a-f]{64}$/.test(token) ? token : null;
}
