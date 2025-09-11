import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { type MutationCtx, mutation, query } from "./_generated/server";

// helpers
async function assertNoOverlap({
  ctx,
  vehicleId,
  driverId,
  startAt,
  endAt,
  ignoreBookingId,
}: {
  ctx: MutationCtx;
  vehicleId: Id<"vehicles">;
  driverId: Id<"drivers">;
  startAt: number;
  endAt: number;
  ignoreBookingId?: Id<"bookings">;
}) {
  const statuses = new Set(["pending", "approved"]);
  const veh = await ctx.db
    .query("bookings")
    .withIndex("by_vehicle_start", (q) =>
      q.eq("vehicleId", vehicleId).lt("startAt", endAt)
    )
    .collect();
  for (const b of veh) {
    if (ignoreBookingId && b._id === ignoreBookingId) {
      continue;
    }
    if (b.endAt > startAt && statuses.has(b.status)) {
      throw new Error("Vehicle is already booked in this period.");
    }
  }
  const drv = await ctx.db
    .query("bookings")
    .withIndex("by_driver_start", (q) =>
      q.eq("driverId", driverId).lt("startAt", endAt)
    )
    .collect();
  for (const b of drv) {
    if (ignoreBookingId && b._id === ignoreBookingId) {
      continue;
    }
    if (b.endAt > startAt && statuses.has(b.status)) {
      throw new Error("Driver is already booked in this period.");
    }
  }
}

export const list = query({
  args: {
    status: v.optional(v.string()),
    from: v.optional(v.number()),
    to: v.optional(v.number()),
    regionId: v.optional(v.id("regions")),
    vehicleId: v.optional(v.id("vehicles")),
    driverId: v.optional(v.id("drivers")),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("bookings");
    const { vehicleId } = args;
    if (vehicleId) {
      // @ts-expect-error Query type differ
      q = q.withIndex("by_vehicle_start", (x) =>
        x.eq("vehicleId", vehicleId).gte("startAt", args.from ?? 0)
      );
    }
    const all = await q.collect();
    return all.filter((b) => {
      if (args.status && b.status !== args.status) {
        return false;
      }
      if (args.regionId && String(b.regionId) !== String(args.regionId)) {
        return false;
      }
      if (args.driverId && String(b.driverId) !== String(args.driverId)) {
        return false;
      }
      if (args.from && b.endAt < args.from) {
        return false;
      }
      if (args.to && b.startAt > args.to) {
        return false;
      }
      return true;
    });
  },
});

export const detail = query({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.id);
    if (!booking) {
      return null;
    }
    const approvals = await ctx.db
      .query("bookingApprovals")
      .withIndex("by_booking_level", (q) => q.eq("bookingId", args.id))
      .collect();
    return { booking, approvals: approvals.sort((a, b) => a.level - b.level) };
  },
});

export const createDraft = mutation({
  args: {
    asUserId: v.id("users"),
    payload: v.object({
      regionId: v.id("regions"),
      vehicleId: v.id("vehicles"),
      driverId: v.id("drivers"),
      startAt: v.number(),
      endAt: v.number(),
      origin: v.optional(v.string()),
      destination: v.optional(v.string()),
      purpose: v.string(),
      passengersCount: v.optional(v.number()),
    }),
  },
  handler: async (ctx, { asUserId, payload }) => {
    const code = `BK-${Date.now()}`;
    await assertNoOverlap({
      ctx,
      vehicleId: payload.vehicleId,
      driverId: payload.driverId,
      startAt: payload.startAt,
      endAt: payload.endAt,
    });
    const id = await ctx.db.insert("bookings", {
      code,
      regionId: payload.regionId,
      vehicleId: payload.vehicleId,
      driverId: payload.driverId,
      requestedBy: asUserId,
      startAt: payload.startAt,
      endAt: payload.endAt,
      origin: payload.origin,
      destination: payload.destination,
      purpose: payload.purpose,
      passengersCount: payload.passengersCount,
      status: "draft",
      currentLevel: 0,
    });
    await ctx.runMutation(api.activity.log, {
      module: "booking",
      refId: String(id),
      userId: asUserId,
      action: "created",
    });
    return id;
  },
});

export const setApprovers = mutation({
  args: {
    asUserId: v.id("users"),
    bookingId: v.id("bookings"),
    approverIds: v.array(v.id("users")), // ordered L1..N
  },
  handler: async (ctx, { asUserId, bookingId, approverIds }) => {
    if (approverIds.length < 2) {
      throw new Error("Minimal 2 approver levels.");
    }
    const bookingDetail = await ctx.db.get(bookingId);
    if (!bookingDetail) {
      throw new Error("Booking not found.");
    }
    if (bookingDetail.status !== "draft") {
      throw new Error("Only draft can set approvers.");
    }

    // clear existing
    const existing = await ctx.db
      .query("bookingApprovals")
      .withIndex("by_booking_level", (q) => q.eq("bookingId", bookingId))
      .collect();
    await Promise.all(existing.map((e) => ctx.db.delete(e._id)));

    await Promise.all(
      approverIds.map((approverId, i) =>
        ctx.db.insert("bookingApprovals", {
          bookingId,
          level: i + 1,
          approverId,
          status: "pending",
        })
      )
    );
    await ctx.runMutation(api.activity.log, {
      module: "booking",
      refId: String(bookingId),
      userId: asUserId,
      action: "set_approvers",
      afterData: approverIds,
    });
  },
});

export const submit = mutation({
  args: { asUserId: v.id("users"), bookingId: v.id("bookings") },
  handler: async (ctx, { asUserId, bookingId }) => {
    const b = await ctx.db.get(bookingId);
    if (!b) {
      throw new Error("Not found.");
    }
    if (b.status !== "draft") {
      throw new Error("Only draft can be submitted.");
    }

    // validations again on submit (in case dates changed)
    await assertNoOverlap({
      ctx,
      vehicleId: b.vehicleId,
      driverId: b.driverId,
      startAt: b.startAt,
      endAt: b.endAt,
    });

    const approvals = await ctx.db
      .query("bookingApprovals")
      .withIndex("by_booking_level", (q) => q.eq("bookingId", bookingId))
      .collect();
    if (approvals.length < 2) {
      throw new Error("Minimal 2 approver levels.");
    }

    await ctx.db.patch(bookingId, { status: "pending", currentLevel: 1 });
    await ctx.runMutation(api.activity.log, {
      module: "booking",
      refId: String(bookingId),
      userId: asUserId,
      action: "submitted",
    });
  },
});

export const cancel = mutation({
  args: { asUserId: v.id("users"), bookingId: v.id("bookings") },
  handler: async (ctx, { asUserId, bookingId }) => {
    const b = await ctx.db.get(bookingId);
    if (!b) {
      throw new Error("Not found.");
    }
    if (["approved", "completed", "rejected"].includes(b.status)) {
      throw new Error("Cannot cancel in final state.");
    }
    await ctx.db.patch(bookingId, { status: "cancelled" });
    await ctx.runMutation(api.activity.log, {
      module: "booking",
      refId: String(bookingId),
      userId: asUserId,
      action: "cancelled",
    });
  },
});
