import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

export const get = query({
  args: { id: v.id("users") },
  handler: async (ctx, args) => ctx.db.get(args.id),
});

export const seedDemo = mutation({
  handler: async (ctx) => {
    const exists = await ctx.db.query("users").collect();
    if (exists.length > 0) {
      return { seeded: false };
    }

    // regions
    const pusat = await ctx.db.insert("regions", {
      name: "PUSAT",
      code: "PUSAT",
    });
    const cabang = await ctx.db.insert("regions", {
      name: "CABANG",
      code: "CABANG",
    });
    const tambangs = await Promise.all(
      [
        "TAMBANG-A",
        "TAMBANG-B",
        "TAMBANG-C",
        "TAMBANG-D",
        "TAMBANG-E",
        "TAMBANG-F",
      ].map((t) => ctx.db.insert("regions", { name: t, code: t }))
    );

    // users
    const admin = await ctx.db.insert("users", {
      name: "Admin",
      email: "admin@example.com",
      role: "admin",
      regionId: pusat,
    });
    const approver1 = await ctx.db.insert("users", {
      name: "Approver 1",
      email: "approver1@example.com",
      role: "approver",
      regionId: cabang,
    });
    const approver2 = await ctx.db.insert("users", {
      name: "Approver 2",
      email: "approver2@example.com",
      role: "approver",
      regionId: cabang,
    });

    // vehicles & drivers (minimal)
    const v1 = await ctx.db.insert("vehicles", {
      regionId: pusat,
      plateNumber: "B 1234 ABC",
      type: "passenger",
      ownership: "company",
      status: "active",
      vendorName: undefined,
      brand: "Toyota",
      model: "Innova",
      fuelType: "pertamax",
      capacity: 6,
      serviceIntervalKm: 10_000,
      nextServiceOdometer: 30_000,
      nextServiceDate: undefined,
    });
    const v2 = await ctx.db.insert("vehicles", {
      regionId: tambangs[0],
      plateNumber: "B 5678 DEF",
      type: "cargo",
      ownership: "rented",
      vendorName: "PT XYZ",
      status: "active",
      brand: "Mitsubishi",
      model: "Colt",
      fuelType: "diesel",
      capacity: 2,
      serviceIntervalKm: 15_000,
      nextServiceOdometer: 45_000,
      nextServiceDate: undefined,
    });

    const d1 = await ctx.db.insert("drivers", {
      regionId: pusat,
      name: "Andi",
      phone: "0812-1111-1111",
      licenseNumber: "SIM-A-ANDI",
      status: "active",
    });
    const d2 = await ctx.db.insert("drivers", {
      regionId: cabang,
      name: "Budi",
      phone: "0812-2222-2222",
      licenseNumber: "SIM-B-BUDI",
      status: "active",
    });

    return {
      seeded: true,
      users: [admin, approver1, approver2],
      vehicles: [v1, v2],
      drivers: [d1, d2],
    };
  },
});
