import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Constants
const DEFAULT_MAINTENANCE_ALERT_DAYS = 30;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;
const MS_PER_DAY =
  HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND;

// Create a new vehicle
export const createVehicle = mutation({
  args: {
    licensePlate: v.string(),
    type: v.union(v.literal("personnel"), v.literal("goods")),
    ownership: v.union(v.literal("owned"), v.literal("rented")),
    brand: v.string(),
    model: v.string(),
    year: v.number(),
    capacity: v.number(),
    fuelType: v.union(v.literal("gasoline"), v.literal("diesel")),
    region: v.string(),
    rentalCompany: v.optional(v.string()),
    registrationExpiry: v.number(),
    insuranceExpiry: v.number(),
    currentMileage: v.number(),
    fuelConsumptionRate: v.number(),
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    // Check if user has permission (admin or pool_manager)
    const user = await ctx.db.get(args.createdBy);
    if (!user || (user.role !== "admin" && user.role !== "pool_manager")) {
      throw new ConvexError(
        "Unauthorized: Only admins and pool managers can create vehicles"
      );
    }

    // Check if license plate already exists
    const existingVehicle = await ctx.db
      .query("vehicles")
      .withIndex("by_license_plate", (q) =>
        q.eq("licensePlate", args.licensePlate)
      )
      .first();

    if (existingVehicle) {
      throw new ConvexError("Vehicle with this license plate already exists");
    }

    const { createdBy, ...vehicleData } = args;

    // Create vehicle
    const vehicleId = await ctx.db.insert("vehicles", {
      ...vehicleData,
      status: "available",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId: createdBy,
      action: "vehicle_created",
      entityType: "vehicles",
      entityId: vehicleId,
      details: {
        newValue: {
          licensePlate: args.licensePlate,
          brand: args.brand,
          model: args.model,
          type: args.type,
        },
      },
      timestamp: Date.now(),
    });

    return { vehicleId, message: "Vehicle created successfully" };
  },
});

// Get all vehicles with optional filtering
export const getVehicles = query({
  args: {
    region: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("available"),
        v.literal("in_use"),
        v.literal("maintenance"),
        v.literal("retired")
      )
    ),
    type: v.optional(v.union(v.literal("personnel"), v.literal("goods"))),
    ownership: v.optional(v.union(v.literal("owned"), v.literal("rented"))),
  },
  handler: async (ctx, args) => {
    const vehicleQuery = ctx.db.query("vehicles");

    const vehicles = await vehicleQuery.collect();

    // Apply filters
    let filteredVehicles = vehicles;

    if (args.region) {
      filteredVehicles = filteredVehicles.filter(
        (vehicle) => vehicle.region === args.region
      );
    }

    if (args.status) {
      filteredVehicles = filteredVehicles.filter(
        (vehicle) => vehicle.status === args.status
      );
    }

    if (args.type) {
      filteredVehicles = filteredVehicles.filter(
        (vehicle) => vehicle.type === args.type
      );
    }

    if (args.ownership) {
      filteredVehicles = filteredVehicles.filter(
        (vehicle) => vehicle.ownership === args.ownership
      );
    }

    // Sort by creation date (newest first)
    return filteredVehicles.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Get vehicle by ID
export const getVehicle = query({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) {
      throw new ConvexError("Vehicle not found");
    }
    return vehicle;
  },
});

// Update vehicle
export const updateVehicle = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    licensePlate: v.optional(v.string()),
    type: v.optional(v.union(v.literal("personnel"), v.literal("goods"))),
    ownership: v.optional(v.union(v.literal("owned"), v.literal("rented"))),
    brand: v.optional(v.string()),
    model: v.optional(v.string()),
    year: v.optional(v.number()),
    capacity: v.optional(v.number()),
    fuelType: v.optional(v.union(v.literal("gasoline"), v.literal("diesel"))),
    status: v.optional(
      v.union(
        v.literal("available"),
        v.literal("in_use"),
        v.literal("maintenance"),
        v.literal("retired")
      )
    ),
    region: v.optional(v.string()),
    rentalCompany: v.optional(v.string()),
    registrationExpiry: v.optional(v.number()),
    insuranceExpiry: v.optional(v.number()),
    currentMileage: v.optional(v.number()),
    fuelConsumptionRate: v.optional(v.number()),
    updatedBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    const { vehicleId, updatedBy, ...updateData } = args;

    // Check if user has permission
    const user = await ctx.db.get(updatedBy);
    if (!user || (user.role !== "admin" && user.role !== "pool_manager")) {
      throw new ConvexError(
        "Unauthorized: Only admins and pool managers can update vehicles"
      );
    }

    const vehicle = await ctx.db.get(vehicleId);
    if (!vehicle) {
      throw new ConvexError("Vehicle not found");
    }

    // Check license plate uniqueness if being updated
    if (
      updateData.licensePlate &&
      updateData.licensePlate !== vehicle.licensePlate
    ) {
      const existingVehicle = await ctx.db
        .query("vehicles")
        .withIndex("by_license_plate", (q) =>
          q.eq("licensePlate", updateData.licensePlate as string)
        )
        .first();

      if (existingVehicle) {
        throw new ConvexError("Vehicle with this license plate already exists");
      }
    }

    // Filter out undefined values
    const updates = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined)
    );

    if (Object.keys(updates).length === 0) {
      return { message: "No updates provided" };
    }

    // Update vehicle
    await ctx.db.patch(vehicleId, {
      ...updates,
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId: updatedBy,
      action: "vehicle_updated",
      entityType: "vehicles",
      entityId: vehicleId,
      details: {
        oldValue: {
          licensePlate: vehicle.licensePlate,
          status: vehicle.status,
          currentMileage: vehicle.currentMileage,
        },
        newValue: updates,
        changes: Object.keys(updates),
      },
      timestamp: Date.now(),
    });

    return { message: "Vehicle updated successfully" };
  },
});

// Update vehicle status (common operation)
export const updateVehicleStatus = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    status: v.union(
      v.literal("available"),
      v.literal("in_use"),
      v.literal("maintenance"),
      v.literal("retired")
    ),
    updatedBy: v.id("users"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user has permission
    const user = await ctx.db.get(args.updatedBy);
    if (
      !user ||
      (user.role !== "admin" &&
        user.role !== "pool_manager" &&
        user.role !== "driver")
    ) {
      throw new ConvexError(
        "Unauthorized: Only admins, pool managers, and drivers can update vehicle status"
      );
    }

    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) {
      throw new ConvexError("Vehicle not found");
    }

    const oldStatus = vehicle.status;

    // Update vehicle status
    await ctx.db.patch(args.vehicleId, {
      status: args.status,
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId: args.updatedBy,
      action: "vehicle_status_updated",
      entityType: "vehicles",
      entityId: args.vehicleId,
      details: {
        oldValue: { status: oldStatus },
        newValue: { status: args.status },
        metadata: {
          reason: args.reason,
          vehicleInfo: `${vehicle.brand} ${vehicle.model} (${vehicle.licensePlate})`,
        },
      },
      timestamp: Date.now(),
    });

    return { message: `Vehicle status updated to ${args.status}` };
  },
});

// Delete vehicle (soft delete by setting status to retired)
export const deleteVehicle = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    deletedBy: v.id("users"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if user has permission (only admin)
    const user = await ctx.db.get(args.deletedBy);
    if (!user || user.role !== "admin") {
      throw new ConvexError("Unauthorized: Only admins can delete vehicles");
    }

    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) {
      throw new ConvexError("Vehicle not found");
    }

    // Check if vehicle has active bookings
    const activeBookings = await ctx.db
      .query("bookingRequests")
      .withIndex("by_vehicle", (q) => q.eq("vehicleId", args.vehicleId))
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "approved")
        )
      )
      .collect();

    if (activeBookings.length > 0) {
      throw new ConvexError("Cannot delete vehicle with active bookings");
    }

    // Soft delete by setting status to retired
    await ctx.db.patch(args.vehicleId, {
      status: "retired",
      updatedAt: Date.now(),
    });

    // Log activity
    await ctx.db.insert("activityLogs", {
      userId: args.deletedBy,
      action: "vehicle_deleted",
      entityType: "vehicles",
      entityId: args.vehicleId,
      details: {
        metadata: {
          reason: args.reason,
          vehicleInfo: `${vehicle.brand} ${vehicle.model} (${vehicle.licensePlate})`,
        },
      },
      timestamp: Date.now(),
    });

    return { message: "Vehicle deleted successfully" };
  },
});

// Get vehicle statistics
export const getVehicleStats = query({
  args: {
    region: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const vehicles = await ctx.db.query("vehicles").collect();

    // Filter by region if provided
    const filteredVehicles = args.region
      ? vehicles.filter((vehicle) => vehicle.region === args.region)
      : vehicles;

    // Calculate statistics
    const stats = {
      total: filteredVehicles.length,
      available: filteredVehicles.filter(
        (vehicle) => vehicle.status === "available"
      ).length,
      inUse: filteredVehicles.filter((vehicle) => vehicle.status === "in_use")
        .length,
      maintenance: filteredVehicles.filter(
        (vehicle) => vehicle.status === "maintenance"
      ).length,
      retired: filteredVehicles.filter(
        (vehicle) => vehicle.status === "retired"
      ).length,
      owned: filteredVehicles.filter((vehicle) => vehicle.ownership === "owned")
        .length,
      rented: filteredVehicles.filter(
        (vehicle) => vehicle.ownership === "rented"
      ).length,
      personnel: filteredVehicles.filter(
        (vehicle) => vehicle.type === "personnel"
      ).length,
      goods: filteredVehicles.filter((vehicle) => vehicle.type === "goods")
        .length,
      gasoline: filteredVehicles.filter(
        (vehicle) => vehicle.fuelType === "gasoline"
      ).length,
      diesel: filteredVehicles.filter(
        (vehicle) => vehicle.fuelType === "diesel"
      ).length,
    };

    return stats;
  },
});

// Get vehicles requiring maintenance (based on expiry dates)
export const getMaintenanceAlerts = query({
  args: {
    region: v.optional(v.string()),
    daysAhead: v.optional(v.number()), // Days to look ahead for upcoming expirations
  },
  handler: async (ctx, args) => {
    const daysAhead = args.daysAhead || DEFAULT_MAINTENANCE_ALERT_DAYS;
    const cutoffDate = Date.now() + daysAhead * MS_PER_DAY;

    const vehicles = await ctx.db.query("vehicles").collect();

    // Filter by region if provided
    const filteredVehicles = args.region
      ? vehicles.filter((vehicle) => vehicle.region === args.region)
      : vehicles;

    // Type definition for maintenance alerts
    type MaintenanceAlert = {
      type: "registration" | "insurance";
      vehicleId: string;
      licensePlate: string;
      brand: string;
      model: string;
      expiryDate: number;
      isOverdue: boolean;
      daysUntilExpiry: number;
    };

    // Find vehicles with upcoming or overdue maintenance
    const alerts = filteredVehicles
      .filter((vehicle) => vehicle.status !== "retired")
      .flatMap((vehicle) => {
        const vehicleAlerts: MaintenanceAlert[] = [];

        // Check registration expiry
        if (vehicle.registrationExpiry <= cutoffDate) {
          vehicleAlerts.push({
            type: "registration",
            vehicleId: vehicle._id,
            licensePlate: vehicle.licensePlate,
            brand: vehicle.brand,
            model: vehicle.model,
            expiryDate: vehicle.registrationExpiry,
            isOverdue: vehicle.registrationExpiry <= Date.now(),
            daysUntilExpiry: Math.ceil(
              (vehicle.registrationExpiry - Date.now()) / MS_PER_DAY
            ),
          });
        }

        // Check insurance expiry
        if (vehicle.insuranceExpiry <= cutoffDate) {
          vehicleAlerts.push({
            type: "insurance",
            vehicleId: vehicle._id,
            licensePlate: vehicle.licensePlate,
            brand: vehicle.brand,
            model: vehicle.model,
            expiryDate: vehicle.insuranceExpiry,
            isOverdue: vehicle.insuranceExpiry <= Date.now(),
            daysUntilExpiry: Math.ceil(
              (vehicle.insuranceExpiry - Date.now()) / MS_PER_DAY
            ),
          });
        }

        return vehicleAlerts;
      })
      .sort((a, b) => a.expiryDate - b.expiryDate);

    return alerts;
  },
});
