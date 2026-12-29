// Makes one environment's sign-in settings.
//   node scripts/generate-auth-keys.mjs https://aptivance.example   prints them, for production
//   node scripts/generate-auth-keys.mjs --dev                       sets them on your own dev deployment
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exportJWK, exportPKCS8, generateKeyPair } from "jose";

const dev = process.argv.includes("--dev");
const siteUrl = dev ? "http://localhost:3000" : process.argv[2];
if (!siteUrl) {
  console.error("Give the site address, or --dev.");
  process.exit(1);
}

const { publicKey, privateKey } = await generateKeyPair("ES256", { extractable: true });
const kid = randomUUID();
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid, alg: "ES256", use: "sig" }] };
const pem = await exportPKCS8(privateKey);
const serverSecret = randomBytes(32).toString("hex");

const settings = [
  `SITE_URL=${siteUrl}`,
  `JWT_KID=${kid}`,
  // The key without its header, footer and line breaks, so it survives any env file
  `JWT_PRIVATE_KEY=${pem.replace(/-----[^-]+-----|\s/g, "")}`,
  `JWT_JWKS=data:text/plain;charset=utf-8;base64,${Buffer.from(JSON.stringify(jwks)).toString("base64")}`,
  `AUTH_SERVER_SECRET=${serverSecret}`,
  `EMAIL_TEST_MODE=${dev}`,
].join("\n");

if (!dev) {
  console.log(settings);
  process.exit(0);
}

const local = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
if (!/^CONVEX_DEPLOYMENT=dev:/m.test(local)) {
  console.error("Run `pnpm exec convex dev --once` first. --dev only works on a dev deployment.");
  process.exit(1);
}
if (/^AUTH_SERVER_SECRET=./m.test(local)) {
  console.error("Already set up. Remove AUTH_SERVER_SECRET from .env.local to make new keys.");
  process.exit(1);
}

const folder = mkdtempSync(join(tmpdir(), "aptivance-"));
try {
  const file = join(folder, "settings.env");
  writeFileSync(file, settings, { mode: 0o600 });
  const { status } = spawnSync(
    process.execPath,
    ["node_modules/convex/bin/main.js", "env", "set", "--from-file", file],
    { stdio: "inherit" },
  );
  if (status !== 0) process.exit(status ?? 1);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
writeFileSync(
  ".env.local",
  `${local.trimEnd()}\n\nNEXT_PUBLIC_SITE_URL=${siteUrl}\nAUTH_SERVER_SECRET=${serverSecret}\n`,
);
console.log("Done. Sign-in works on this deployment and in .env.local.");
