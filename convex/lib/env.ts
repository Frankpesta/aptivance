/** Reads a setting that must exist. Names are in docs/03-architecture.md. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set on this Convex deployment.`);
  return value;
}

/** Everywhere except production. Production is the only place that sets it to "false". */
export function isTestMode(): boolean {
  return process.env.EMAIL_TEST_MODE !== "false";
}

/** First line of every function in convex/dev. */
export function requireDevelopment(): void {
  if (!isTestMode()) throw new Error("Refused. EMAIL_TEST_MODE is false, which marks production.");
}
