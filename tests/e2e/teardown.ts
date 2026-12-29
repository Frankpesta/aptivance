import { convexRun, hasBackend } from "./backend";

export default async function teardown() {
  if (hasBackend) await convexRun("dev/testing:removeTestAccounts");
}
