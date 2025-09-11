import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";

export const completeExpiredApprovedBookings = internalMutation({
  handler: async (ctx) => {
    const now = Date.now();
    const approved = (await ctx.db.query("bookings").collect()).filter(
      (b) => b.status === "approved" && b.endAt <= now
    );
    for (const b of approved) {
      await ctx.db.patch(b._id, { status: "completed" });
    }
    return { completed: approved.length };
  },
});

const crons = cronJobs();

// Schedule to run every 30 minutes.
crons.interval(
  "completeExpiredApprovedBookings",
  { minutes: 30 },
  internal.crons.completeExpiredApprovedBookings,
  {}
);

export default crons;
