import { v } from "convex/values";
import { query } from "./_generated/server";

export const regions = query({
  handler: async (ctx) => ctx.db.query("regions").collect(),
});

export const vehicles = query({
  args: { regionId: v.optional(v.id("regions")) },
  handler: async (ctx, args) => {
    const { regionId } = args;
    if (regionId) {
      return await ctx.db
        .query("vehicles")
        .withIndex("by_region", (q) => q.eq("regionId", regionId))
        .collect();
    }
    return await ctx.db.query("vehicles").collect();
  },
});

export const drivers = query({
  args: { regionId: v.optional(v.id("regions")) },
  handler: async (ctx, args) => {
    const { regionId } = args;
    if (regionId) {
      return await ctx.db
        .query("drivers")
        .withIndex("by_region", (q) => q.eq("regionId", regionId))
        .collect();
    }
    return await ctx.db.query("drivers").collect();
  },
});
