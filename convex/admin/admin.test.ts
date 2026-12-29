// @vitest-environment node
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "../_generated/api";
import {
  addPerson,
  newBackend,
  SERVER,
  signUp,
  stubAuthEnv,
  tokenFromEmail,
  type TestBackend,
} from "../test.setup";

let t: TestBackend;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  await stubAuthEnv();
  t = newBackend();
});

afterEach(async () => {
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const code = (value: string) => ({ data: { code: value } });

type Validator =
  | { type: "object"; value: Record<string, { fieldType: Validator; optional: boolean }> }
  | { type: "id"; tableName: string }
  | { type: "union"; value: Validator[] }
  | { type: "literal"; value: unknown }
  | { type: "array" | "record" | "string" | "number" | "boolean" | "null" | "any" | "bigint" };

/** The smallest value a validator accepts, so a call gets past the argument check to the guard. */
function sample(validator: Validator): unknown {
  switch (validator.type) {
    case "object":
      return Object.fromEntries(
        Object.entries(validator.value)
          .filter(([, field]) => !field.optional)
          .map(([name, field]) => [name, sample(field.fieldType)]),
      );
    case "id":
      // The shape convex-test gives its own ids
      return validator.tableName.padStart(32, "0");
    case "union":
      return sample(validator.value[0]!);
    case "literal":
      return validator.value;
    case "array":
      return [];
    case "record":
      return {};
    case "string":
      return "x";
    case "number":
      return 1;
    case "boolean":
      return true;
    case "bigint":
      return BigInt(1);
    default:
      return null;
  }
}

type Registered = {
  isPublic?: boolean;
  isQuery?: boolean;
  isMutation?: boolean;
  isAction?: boolean;
  exportArgs?: () => string;
};

// Every file in convex/admin, and every admin.ts elsewhere. New ones are picked up by themselves
const files = {
  ...import.meta.glob<Record<string, Registered>>("./*.ts", { eager: true }),
  ...import.meta.glob<Record<string, Registered>>("../*/admin.ts", { eager: true }),
};
const functions = Object.entries(files)
  .filter(([path]) => !path.includes(".test."))
  .flatMap(([path, exports]) =>
    Object.entries(exports)
      .filter(([, fn]) => fn.isPublic)
      .map(([name, fn]) => ({
        path: `${path
          .replace(/^\.\//, "admin/")
          .replace(/^\.\.\//, "")
          .replace(/\.ts$/, "")}:${name}`,
        fn,
      })),
  );

describe("admin functions", () => {
  it("are found", () => expect(functions.length).toBeGreaterThanOrEqual(5));

  it.each(functions)("$path refuses students and visitors", async ({ path, fn }) => {
    const { as } = await addPerson(t, "student");
    const args = sample(JSON.parse(fn.exportArgs!()) as Validator) as Record<string, unknown>;
    const call = (client: Pick<typeof as, "query" | "mutation" | "action">) =>
      fn.isQuery
        ? client.query(makeFunctionReference<"query">(path), args)
        : fn.isMutation
          ? client.mutation(makeFunctionReference<"mutation">(path), args)
          : client.action(makeFunctionReference<"action">(path), args);
    await expect(call(as)).rejects.toMatchObject(code("FORBIDDEN"));
    await expect(call(t)).rejects.toMatchObject(code("UNAUTHENTICATED"));
  });
});

const accept = (token: string) =>
  t.action(api.auth.node.acceptInvite, {
    serverSecret: SERVER,
    token,
    password: "eight quiet rivers",
  });

describe("the team", () => {
  it("is the owner's to change, not every admin's", async () => {
    const { as } = await addPerson(t, "admin");
    await expect(as.query(api.admin.team.list, {})).rejects.toMatchObject(code("FORBIDDEN"));
  });

  it("invites, resends, joins and removes someone", async () => {
    const { as } = await addPerson(t, "admin", { isOwner: true });
    const amaka = { name: "Amaka Obi", email: "amaka@example.com" };
    await as.mutation(api.admin.team.invite, amaka);
    const first = await tokenFromEmail(t, amaka.email, "accept-invite");
    await as.mutation(api.admin.team.invite, amaka);
    const second = await tokenFromEmail(t, amaka.email, "accept-invite");
    await expect(accept(first)).rejects.toMatchObject(code("NOT_FOUND"));

    const { sessionToken, role } = await accept(second);
    expect(role).toBe("admin");
    await expect(as.mutation(api.admin.team.invite, amaka)).rejects.toMatchObject(
      code("INVALID_INPUT"),
    );
    const team = await as.query(api.admin.team.list, {});
    const member = team.find((person) => person.email === amaka.email);
    expect(member).toMatchObject({ joined: true, isOwner: false });

    await as.mutation(api.admin.team.remove, { userId: member!.userId });
    expect(
      await t.action(api.auth.node.refresh, { serverSecret: SERVER, sessionToken }),
    ).toBeNull();
    await expect(
      t.action(api.auth.node.signIn, {
        serverSecret: SERVER,
        ip: "1.1.1.1",
        email: amaka.email,
        password: "eight quiet rivers",
      }),
    ).rejects.toMatchObject(code("UNAUTHENTICATED"));
    expect(await as.query(api.admin.team.list, {})).toHaveLength(1);

    // They can be asked back
    await as.mutation(api.admin.team.invite, amaka);
    expect(await accept(await tokenFromEmail(t, amaka.email, "accept-invite"))).toMatchObject({
      role: "admin",
    });
  });

  it("cancels a waiting invitation when the person is removed", async () => {
    const { as } = await addPerson(t, "admin", { isOwner: true });
    await as.mutation(api.admin.team.invite, { name: "Amaka Obi", email: "amaka@example.com" });
    const token = await tokenFromEmail(t, "amaka@example.com", "accept-invite");
    const team = await as.query(api.admin.team.list, {});
    const waiting = team.find((person) => !person.joined && !person.isYou)!;
    await as.mutation(api.admin.team.remove, { userId: waiting.userId });
    await expect(accept(token)).rejects.toMatchObject(code("NOT_FOUND"));
  });

  it("never turns a student account into an admin", async () => {
    const { as } = await addPerson(t, "admin", { isOwner: true });
    await signUp(t, "amaka@example.com");
    await expect(
      as.mutation(api.admin.team.invite, { name: "Amaka Obi", email: "amaka@example.com" }),
    ).rejects.toMatchObject(code("INVALID_INPUT"));
  });

  it("keeps the last owner", async () => {
    const { as, userId } = await addPerson(t, "admin", { isOwner: true });
    await expect(as.mutation(api.admin.team.remove, { userId })).rejects.toMatchObject(
      code("INVALID_INPUT"),
    );
  });
});

describe("the first owner", () => {
  const florence = { name: "Florence", email: "florence@example.com" };

  it("is invited by email, once", async () => {
    await t.mutation(internal.admin.bootstrap.createOwner, florence);
    await expect(t.mutation(internal.admin.bootstrap.createOwner, florence)).rejects.toThrow(
      "already an owner",
    );
    const token = await tokenFromEmail(t, florence.email, "accept-invite");
    expect(await accept(token)).toMatchObject({ role: "admin" });
  });

  it("cannot take over an account someone else made", async () => {
    await signUp(t, florence.email);
    await expect(t.mutation(internal.admin.bootstrap.createOwner, florence)).rejects.toThrow(
      "already has an account",
    );
  });
});
