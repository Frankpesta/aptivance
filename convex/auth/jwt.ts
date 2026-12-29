import { importPKCS8, SignJWT } from "jose";
import { requireEnv } from "../lib/env";

export const ACCESS_TOKEN_SECONDS = 10 * 60;

/** Proves who is calling, for 10 minutes. Never holds the role: guards read that fresh. */
export async function signAccessToken(
  userId: string,
  sessionId: string,
  audience = "aptivance",
): Promise<string> {
  const body = requireEnv("JWT_PRIVATE_KEY");
  const key = await importPKCS8(
    `-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----`,
    "ES256",
  );
  return await new SignJWT({})
    .setProtectedHeader({ alg: "ES256", typ: "JWT", kid: requireEnv("JWT_KID") })
    .setSubject(`${userId}|${sessionId}`)
    .setIssuer(requireEnv("SITE_URL"))
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_SECONDS}s`)
    .sign(key);
}
