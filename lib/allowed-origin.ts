type Settings = Record<string, string | undefined>;

/** Only our own pages may call the sign-in handlers. Vercel previews get their own addresses. */
export function isAllowedOrigin(origin: string | null, env: Settings): boolean {
  if (!origin) return false;
  const allowed = [env.NEXT_PUBLIC_SITE_URL];
  if (env.VERCEL_ENV === "preview") {
    for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
      if (host) allowed.push(`https://${host}`);
    }
  }
  return allowed.some((url) => url !== undefined && url.replace(/\/$/, "") === origin);
}
