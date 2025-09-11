import { v } from "convex/values";
import { query } from "./_generated/server";

export const usageSeries = query({
  args: { from: v.number(), to: v.number(), intervalDays: v.number() },
  handler: async (ctx, { from, to, intervalDays }) => {
    const all = await ctx.db.query("bookings").collect();
    const buckets: Record<string, number> = {};
    const dayMs = 24 * 60 * 60 * 1000;
    for (let t = from; t <= to; t += intervalDays * dayMs) {
      const key = new Date(t).toISOString().slice(0, 10);
      buckets[key] = 0;
    }
    for (const b of all) {
      if (b.startAt > to || b.endAt < from) continue;
      const key = new Date(b.startAt - (b.startAt % (intervalDays * dayMs)))
        .toISOString()
        .slice(0, 10);
      if (key in buckets) buckets[key] += 1;
    }
    return Object.entries(buckets).map(([date, count]) => ({ date, count }));
  },
});

export const topVehicles = query({
  args: { from: v.number(), to: v.number(), limit: v.number() },
  handler: async (ctx, { from, to, limit }) => {
    const all = await ctx.db.query("bookings").collect();
    const counts: Record<string, number> = {};
    for (const b of all) {
      if (b.startAt > to || b.endAt < from) continue;
      const key = String(b.vehicleId);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    const entries = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);
    const result = [];
    for (const [vehicleId, count] of entries) {
      const v = await ctx.db.get(vehicleId as any);
      result.push({ vehicleId, plateNumber: v?.plateNumber ?? "", count });
    }
    return result;
  },
});
