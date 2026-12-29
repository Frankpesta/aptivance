import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const local = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";

/** These tests make real accounts, so they need a dev deployment that is set up for sign-in. */
export const hasBackend =
  /^CONVEX_DEPLOYMENT=dev:/m.test(local) && /^AUTH_SERVER_SECRET=./m.test(local);

export const convexUrl = /^NEXT_PUBLIC_CONVEX_URL=(.+)$/m.exec(local)?.[1]?.trim() ?? "";

export const PASSWORD = "seven brown goats";

/** Runs an internal function on the dev deployment, the way a developer would. */
export async function convexRun<T>(name: string, args: object = {}): Promise<T> {
  const { stdout } = await run(process.execPath, [
    "node_modules/convex/bin/main.js",
    "run",
    name,
    JSON.stringify(args),
  ]);
  return (stdout.trim() === "" ? null : JSON.parse(stdout)) as T;
}

let count = 0;
export function testEmail(label: string): string {
  return `e2e-${label}-${Date.now().toString(36)}${process.pid}${count++}@example.com`;
}

export async function addPerson(role: "student" | "admin", isOwner = false) {
  const email = testEmail(isOwner ? "owner" : role);
  const name = isOwner ? "Olivia Owner" : "Sam Sample";
  await convexRun("dev/accounts:addTestPerson", { email, name, password: PASSWORD, role, isOwner });
  return { email, name };
}

/** Waits for an email, and returns the path in its link. */
export async function linkFromEmail(to: string, path: string): Promise<string> {
  for (let tries = 0; tries < 8; tries++) {
    const emails = await convexRun<Array<{ text: string }>>("dev/outbox:latest", { to });
    for (const { text } of emails) {
      const link = new RegExp(`/${path}\\?token=[0-9a-f]{64}`).exec(text)?.[0];
      if (link) return link;
    }
  }
  throw new Error(`No ${path} email for ${to}`);
}
