import { v } from "convex/values";
import { query } from "./_generated/server";

// simple list for UI table
export const search = query({
  args: {
    from: v.number(),
    to: v.number(),
    regionId: v.optional(v.id("regions")),
    vehicleId: v.optional(v.id("vehicles")),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const q = ctx.db.query("bookings");
    const all = await q.collect();
    const rows = all.filter((b) => {
      if (b.endAt < args.from) {
        return false;
      }
      if (b.startAt > args.to) {
        return false;
      }
      if (args.regionId && String(b.regionId) !== String(args.regionId)) {
        return false;
      }
      if (args.vehicleId && String(b.vehicleId) !== String(args.vehicleId)) {
        return false;
      }
      if (args.status && b.status !== args.status) {
        return false;
      }
      return true;
    });
    return rows.sort((a, b) => a.startAt - b.startAt);
  },
});

// produce an .xlsx and return a download URL
// export const exportXlsx = mutation({
//   args: {
//     from: v.number(),
//     to: v.number(),
//     regionId: v.optional(v.id("regions")),
//     vehicleId: v.optional(v.id("vehicles")),
//     status: v.optional(v.string()),
//     requestedBy: v.optional(v.id("users")),
//   },
//   handler: async (ctx, args) => {
//     "use node";
//     const rows = await ctx.runQuery(api.reports.search, args);

//     const { default: XLSX } = await import("xlsx");
//     const sheetData = [
//       [
//         "Kode",
//         "Tgl Mulai",
//         "Tgl Selesai",
//         "Region",
//         "Kendaraan",
//         "Driver",
//         "Tujuan",
//         "Status",
//         "Level Aktif",
//       ],
//       // more fields can be added easily
//     ];
//     for (const r of rows) {
//       const region = await ctx
//         .runQuery(api.masters.regions)
//         .then(
//           (rs) =>
//             rs.find((x) => String(x._id) === String(r.regionId))?.name ?? ""
//         );
//       const vehicle = await ctx.db.get(r.vehicleId);
//       const driver = await ctx.db.get(r.driverId);
//       sheetData.push([
//         r.code,
//         new Date(r.startAt).toLocaleString("id-ID", {
//           timeZone: "Asia/Jakarta",
//         }),
//         new Date(r.endAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
//         region,
//         vehicle?.plateNumber ?? "",
//         driver?.name ?? "",
//         r.destination ?? "",
//         r.status,
//         r.currentLevel.toString(),
//       ]);
//     }
//     const wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.aoa_to_sheet(sheetData);
//     XLSX.utils.book_append_sheet(wb, ws, "Bookings");
//     const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

//     const storageId = await ctx.storage.store(buf);
//     const url = await ctx.storage.getUrl(storageId);
//     await ctx.runMutation(api.activity.log, {
//       module: "report",
//       action: "export",
//       userId: args.requestedBy,
//       afterData: { storageId },
//     });
//     return { url, storageId };
//   },
// });
