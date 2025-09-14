import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users and Authentication
  users: defineTable({
    email: v.string(),
    name: v.string(),
    role: v.union(
      v.literal("admin"),
      v.literal("approver"),
      v.literal("employee"),
      v.literal("pool_manager"),
      v.literal("driver")
    ),
    department: v.string(),
    region: v.string(),
    managerId: v.optional(v.id("users")), // For approval hierarchy
    isActive: v.boolean(),
    passwordHash: v.string(),
    lastLoginAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"])
    .index("by_region", ["region"])
    .index("by_manager", ["managerId"]),

  // Vehicle Management
  vehicles: defineTable({
    licensePlate: v.string(),
    type: v.union(v.literal("personnel"), v.literal("goods")),
    ownership: v.union(v.literal("owned"), v.literal("rented")),
    brand: v.string(),
    model: v.string(),
    year: v.number(),
    capacity: v.number(),
    fuelType: v.union(v.literal("gasoline"), v.literal("diesel")),
    status: v.union(
      v.literal("available"),
      v.literal("in_use"),
      v.literal("maintenance"),
      v.literal("retired")
    ),
    region: v.string(),
    rentalCompany: v.optional(v.string()),
    registrationExpiry: v.number(),
    insuranceExpiry: v.number(),
    currentMileage: v.number(),
    fuelConsumptionRate: v.number(), // L/100km
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_license_plate", ["licensePlate"])
    .index("by_status", ["status"])
    .index("by_region", ["region"])
    .index("by_type", ["type"])
    .index("by_ownership", ["ownership"]),

  // Booking System
  bookingRequests: defineTable({
    requesterId: v.id("users"),
    vehicleId: v.id("vehicles"),
    driverId: v.optional(v.id("users")),
    startDate: v.number(),
    endDate: v.number(),
    destination: v.string(),
    purpose: v.string(),
    passengerCount: v.number(),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    notes: v.optional(v.string()),
    estimatedDistance: v.optional(v.number()),
    actualDistance: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_requester", ["requesterId"])
    .index("by_vehicle", ["vehicleId"])
    .index("by_driver", ["driverId"])
    .index("by_status", ["status"])
    .index("by_start_date", ["startDate"])
    .index("by_priority", ["priority"]),

  // Approval Workflow
  bookingApprovals: defineTable({
    bookingId: v.id("bookingRequests"),
    approverId: v.id("users"),
    level: v.number(), // 1, 2, 3, etc.
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected")
    ),
    comments: v.optional(v.string()),
    approvedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_booking", ["bookingId"])
    .index("by_approver", ["approverId"])
    .index("by_status", ["status"])
    .index("by_level", ["level"]),

  // Trip Management
  trips: defineTable({
    bookingId: v.id("bookingRequests"),
    vehicleId: v.id("vehicles"),
    driverId: v.id("users"),
    startMileage: v.number(),
    endMileage: v.optional(v.number()),
    fuelConsumed: v.optional(v.number()),
    actualStartTime: v.number(),
    actualEndTime: v.optional(v.number()),
    route: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    expenses: v.optional(
      v.array(
        v.object({
          type: v.string(),
          amount: v.number(),
          description: v.string(),
          receiptUrl: v.optional(v.string()),
        })
      )
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_booking", ["bookingId"])
    .index("by_vehicle", ["vehicleId"])
    .index("by_driver", ["driverId"])
    .index("by_status", ["status"])
    .index("by_start_time", ["actualStartTime"]),

  // Maintenance Management
  maintenanceRecords: defineTable({
    vehicleId: v.id("vehicles"),
    type: v.union(
      v.literal("routine"),
      v.literal("repair"),
      v.literal("inspection")
    ),
    description: v.string(),
    cost: v.number(),
    performedBy: v.string(),
    scheduledDate: v.number(),
    completedDate: v.optional(v.number()),
    status: v.union(
      v.literal("scheduled"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    nextServiceDate: v.optional(v.number()),
    mileageAtService: v.optional(v.number()),
    parts: v.optional(
      v.array(
        v.object({
          name: v.string(),
          partNumber: v.optional(v.string()),
          cost: v.number(),
          quantity: v.number(),
        })
      )
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_vehicle", ["vehicleId"])
    .index("by_status", ["status"])
    .index("by_type", ["type"])
    .index("by_scheduled_date", ["scheduledDate"]),

  // Activity Logging
  activityLogs: defineTable({
    userId: v.id("users"),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    details: v.object({
      oldValue: v.optional(v.any()),
      newValue: v.optional(v.any()),
      changes: v.optional(v.array(v.string())),
      metadata: v.optional(v.object({})),
    }),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_entity", ["entityType", "entityId"])
    .index("by_timestamp", ["timestamp"])
    .index("by_action", ["action"]),

  // Notifications
  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("booking_request"),
      v.literal("approval_required"),
      v.literal("booking_approved"),
      v.literal("booking_rejected"),
      v.literal("maintenance_due"),
      v.literal("trip_reminder"),
      v.literal("system_alert")
    ),
    title: v.string(),
    message: v.string(),
    isRead: v.boolean(),
    relatedEntityType: v.optional(v.string()),
    relatedEntityId: v.optional(v.string()),
    actionUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_is_read", ["isRead"])
    .index("by_type", ["type"])
    .index("by_created_at", ["createdAt"]),

  // System Configuration
  systemConfig: defineTable({
    key: v.string(),
    value: v.any(),
    description: v.optional(v.string()),
    updatedBy: v.id("users"),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  // File Storage (for receipts, documents, etc.)
  files: defineTable({
    name: v.string(),
    type: v.string(),
    size: v.number(),
    url: v.string(),
    uploadedBy: v.id("users"),
    relatedEntityType: v.optional(v.string()),
    relatedEntityId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_uploaded_by", ["uploadedBy"])
    .index("by_related_entity", ["relatedEntityType", "relatedEntityId"]),
});
