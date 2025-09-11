import { mutation } from "./_generated/server";

// Call this via Convex scheduler (dashboard → Schedules) every 30–60 minutes.
export const completeExpiredApprovedBookings = mutation({
  handler: async (ctx) => {
    const now = Date.now();
    const approved = (await ctx.db.query("bookings").collect())
      .filter((b) => b.status === "approved" && b.endAt <= now);
    for (const b of approved) {
      await ctx.db.patch(b._id, { status: "completed" });
    }
    return { completed: approved.length };
  },
});
