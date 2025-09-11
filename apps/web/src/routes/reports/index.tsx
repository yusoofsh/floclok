import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useAction } from "convex/react";
import { useState } from "react";
import { useCurrentUserId } from "@/lib/user";

export const Route = createFileRoute("/reports/")({
  component: ReportsPage,
});

function ReportsPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [from, setFrom] = useState(monthStart.toISOString().slice(0, 16));
  const [to, setTo] = useState(
    new Date(now.getTime() + 24 * 3600e3).toISOString().slice(0, 16)
  );
  const [status, setStatus] = useState<string>("");

  const fromMs = new Date(from).getTime();
  const toMs = new Date(to).getTime();

  const { data: rows } = useSuspenseQuery(
    convexQuery(api.reports.search, {
      from: fromMs,
      to: toMs,
      status: status || undefined,
    })
  );
  const exportXlsx = useAction(api.reports.exportXlsx);
  const { id: asUserId } = useCurrentUserId();

  return (
    <div className="mx-auto max-w-5xl p-4">
      <h1 className="mb-3 font-semibold text-xl">Reports</h1>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1">
          <span className="text-sm">From</span>
          <input
            className="h-9 rounded-md border px-2"
            onChange={(e) => setFrom(e.target.value)}
            type="datetime-local"
            value={from}
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">To</span>
          <input
            className="h-9 rounded-md border px-2"
            onChange={(e) => setTo(e.target.value)}
            type="datetime-local"
            value={to}
          />
        </label>
        <label className="grid gap-1">
          <span className="text-sm">Status</span>
          <select
            className="h-9 rounded-md border px-2"
            onChange={(e) => setStatus(e.target.value)}
            value={status}
          >
            <option value="">All</option>
            {[
              "draft",
              "pending",
              "approved",
              "rejected",
              "cancelled",
              "completed",
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-3">
        <button
          className="h-9 rounded-md bg-primary px-4 text-primary-foreground"
          onClick={async () => {
            const res = await exportXlsx({
              from: fromMs,
              to: toMs,
              status: status || undefined,
              requestedBy: (asUserId ?? "") as any,
            });
            if (res?.url) window.open(res.url, "_blank");
          }}
          type="button"
        >
          Export Excel
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Code</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr className="border-b" key={r._id}>
                <td className="py-2">{r.code}</td>
                <td>{new Date(r.startAt).toLocaleString()}</td>
                <td>{new Date(r.endAt).toLocaleString()}</td>
                <td>{r.status}</td>
                <td>{r.currentLevel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
