import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";

export const myInbox = query({
  args: { asUserId: v.id("users") },
  handler: async (ctx, { asUserId }) => {
    // find bookings where currentLevel doc matches this approver pending
    const approvals = await ctx.db.query("bookingApprovals").collect();
    const mine = approvals.filter(
      (a) => String(a.approverId) === String(asUserId) && a.status === "pending"
    );

    const results: Array<{
      approval: Doc<"bookingApprovals">;
      booking: Doc<"bookings">;
    }> = [];
    for (const a of mine) {
      const b = await ctx.db.get(a.bookingId);
      if (!b) {
        continue;
      }
      if (b.status !== "pending") {
        continue;
      }
      if (b.currentLevel !== a.level) {
        continue;
      }
      results.push({ approval: a, booking: b });
    }
    return results.sort((x, y) => x.booking.startAt - y.booking.startAt);
  },
});

export const decide = mutation({
  args: {
    asUserId: v.id("users"),
    bookingApprovalId: v.id("bookingApprovals"),
    decision: v.union(v.literal("approved"), v.literal("rejected")),
    note: v.optional(v.string()),
  },
  handler: async (ctx, { asUserId, bookingApprovalId, decision, note }) => {
    const ap = await ctx.db.get(bookingApprovalId);
    if (!ap) {
      throw new Error("Approval not found.");
    }
    if (String(ap.approverId) !== String(asUserId)) {
      throw new Error("Not your approval.");
    }
    if (ap.status !== "pending") {
      throw new Error("Already decided.");
    }

    const booking = await ctx.db.get(ap.bookingId);
    if (!booking) {
      throw new Error("Booking missing.");
    }
    if (booking.status !== "pending" || booking.currentLevel !== ap.level) {
      throw new Error("Not active level.");
    }

    await ctx.db.patch(bookingApprovalId, {
      status: decision,
      note,
      decidedAt: Date.now(),
    });
    await ctx.runMutation(api.activity.log, {
      module: "approval",
      refId: String(bookingApprovalId),
      userId: asUserId,
      action: decision,
      afterData: { note },
    });

    if (decision === "rejected") {
      await ctx.db.patch(ap.bookingId, { status: "rejected" });
      await ctx.runMutation(api.activity.log, {
        module: "booking",
        refId: String(ap.bookingId),
        userId: asUserId,
        action: "rejected",
      });
      return;
    }

    // approved: check if there is next level
    const all = await ctx.db
      .query("bookingApprovals")
      .withIndex("by_booking_level", (q) => q.eq("bookingId", ap.bookingId))
      .collect();
    const maxLevel = Math.max(...all.map((x) => x.level));
    if (ap.level < maxLevel) {
      await ctx.db.patch(ap.bookingId, { currentLevel: ap.level + 1 });
      await ctx.runMutation(api.activity.log, {
        module: "booking",
        refId: String(ap.bookingId),
        userId: asUserId,
        action: "advance_level",
        afterData: { currentLevel: ap.level + 1 },
      });
    } else {
      await ctx.db.patch(ap.bookingId, { status: "approved" });
      await ctx.runMutation(api.activity.log, {
        module: "booking",
        refId: String(ap.bookingId),
        userId: asUserId,
        action: "approved",
      });
    }
  },
});
