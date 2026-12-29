import type { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      type: "customJwt",
      // Without this, Convex would not check who the token was made for
      applicationID: "aptivance",
      issuer: process.env.SITE_URL!,
      jwks: process.env.JWT_JWKS!,
      algorithm: "ES256",
    },
  ],
} satisfies AuthConfig;
