import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const log = mutation({
  args: {
    module: v.string(),
    refId: v.optional(v.string()),
    userId: v.optional(v.id("users")),
    action: v.string(),
    beforeData: v.optional(v.any()),
    afterData: v.optional(v.any()),
    ua: v.optional(v.string()),
    ip: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("activityLogs", {
      ...args,
      at: Date.now(),
    });
  },
});
