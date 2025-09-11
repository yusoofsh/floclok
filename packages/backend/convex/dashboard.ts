import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { query } from "./_generated/server";

const MILLISECONDS_PER_DAY = 86_400_000;

export const usageSeries = query({
  args: { from: v.number(), to: v.number(), intervalDays: v.number() },
  handler: async (ctx, { from, to, intervalDays }) => {
    const all = await ctx.db.query("bookings").collect();
    const buckets: Record<string, number> = {};
    const dayMs = MILLISECONDS_PER_DAY;
    for (let t = from; t <= to; t += intervalDays * dayMs) {
      const key = new Date(t).toISOString().slice(0, 10);
      buckets[key] = 0;
    }
    for (const b of all) {
      if (b.startAt > to || b.endAt < from) {
        continue;
      }
      const key = new Date(b.startAt - (b.startAt % (intervalDays * dayMs)))
        .toISOString()
        .slice(0, 10);
      if (key in buckets) {
        buckets[key] += 1;
      }
    }
    return Object.entries(buckets).map(([date, count]) => ({ date, count }));
  },
});

export const topVehicles = query({
  args: { from: v.number(), to: v.number(), limit: v.number() },
  handler: async (ctx, { from, to, limit }) => {
    const all = await ctx.db.query("bookings").collect();
    const counts = new Map<Id<"vehicles">, number>();
    for (const b of all) {
      if (b.startAt > to || b.endAt < from) {
        continue;
      }
      counts.set(b.vehicleId, (counts.get(b.vehicleId) ?? 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);
    const result: { vehicleId: string; plateNumber: string; count: number }[] =
      [];

    for (const [vehicleId, count] of sorted) {
      const vehicle = await ctx.db.get(vehicleId);
      result.push({
        vehicleId: vehicleId.toString(),
        plateNumber: vehicle?.plateNumber ?? "",
        count,
      });
    }

    return result;
  },
});
