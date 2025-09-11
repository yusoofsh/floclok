import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // --- demo users for "impersonate" auth ---
  users: defineTable({
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("approver")),
    regionId: v.optional(v.id("regions")),
  }).index("by_email", ["email"]),

  // --- masters ---
  regions: defineTable({
    name: v.string(),
    code: v.string(),
  }).index("by_code", ["code"]),

  vehicles: defineTable({
    regionId: v.id("regions"),
    plateNumber: v.string(),
    type: v.union(v.literal("passenger"), v.literal("cargo")),
    ownership: v.union(v.literal("company"), v.literal("rented")),
    vendorName: v.optional(v.string()),
    brand: v.optional(v.string()),
    model: v.optional(v.string()),
    fuelType: v.optional(v.string()),
    capacity: v.optional(v.number()),
    serviceIntervalKm: v.optional(v.number()),
    nextServiceOdometer: v.optional(v.number()),
    nextServiceDate: v.optional(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("maintenance"),
      v.literal("inactive")
    ),
  })
    .index("by_plate", ["plateNumber"])
    .index("by_region", ["regionId"]),

  drivers: defineTable({
    regionId: v.id("regions"),
    name: v.string(),
    phone: v.string(),
    licenseNumber: v.string(),
    status: v.union(v.literal("active"), v.literal("inactive")),
  }).index("by_region", ["regionId"]),

  // --- bookings workflow ---
  bookings: defineTable({
    code: v.string(),
    regionId: v.id("regions"),
    vehicleId: v.id("vehicles"),
    driverId: v.id("drivers"),
    requestedBy: v.id("users"),
    startAt: v.number(), // epoch ms
    endAt: v.number(),
    origin: v.optional(v.string()),
    destination: v.optional(v.string()),
    purpose: v.string(),
    passengersCount: v.optional(v.number()),
    status: v.union(
      v.literal("draft"),
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("cancelled"),
      v.literal("completed")
    ),
    currentLevel: v.number(),
  })
    .index("by_vehicle_start", ["vehicleId", "startAt"])
    .index("by_driver_start", ["driverId", "startAt"]),

  bookingApprovals: defineTable({
    bookingId: v.id("bookings"),
    level: v.number(),
    approverId: v.id("users"),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
    note: v.optional(v.string()),
    decidedAt: v.optional(v.number()),
  }).index("by_booking_level", ["bookingId", "level"]),

  activityLogs: defineTable({
    module: v.string(), // booking|approval|master|report
    refId: v.optional(v.string()),
    userId: v.optional(v.id("users")),
    action: v.string(),
    beforeData: v.optional(v.any()),
    afterData: v.optional(v.any()),
    ua: v.optional(v.string()),
    ip: v.optional(v.string()),
    at: v.number(),
  }).index("by_ref", ["module", "refId"]),

  // keep the todo table for your example route
  todos: defineTable({
    text: v.string(),
    completed: v.boolean(),
  }),
});
