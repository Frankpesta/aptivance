import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

/** Records who did what. Call it in the same mutation as the change. */
export async function writeAudit(
  ctx: MutationCtx,
  actor: Doc<"users">,
  action: string,
  target: { table: string; id: string },
  detail?: string,
) {
  await ctx.db.insert("auditLog", {
    actorId: actor._id,
    action,
    targetTable: target.table,
    targetId: target.id,
    detail,
  });
}
