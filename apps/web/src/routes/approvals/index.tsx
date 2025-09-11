import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { useCurrentUserId } from "@/lib/user";

export const Route = createFileRoute("/approvals/")({
  component: ApprovalsInbox,
});

function ApprovalsInbox() {
  const { id: asUserId } = useCurrentUserId();
  const { data, refetch } = useSuspenseQuery(
    convexQuery(api.approvals.myInbox, { asUserId: (asUserId ?? "") as any })
  );
  const decide = useMutation(api.approvals.decide);
  const [note, setNote] = useState("");

  if (!asUserId) return <div className="p-4">Select user to proceed.</div>;

  return (
    <div className="mx-auto max-w-4xl p-4">
      <h1 className="mb-3 font-semibold text-xl">My Approvals</h1>
      {data.length === 0 ? <div>No pending approvals.</div> : null}
      <div className="space-y-3">
        {data.map((row) => (
          <div className="rounded-md border p-3" key={row.approval._id}>
            <div className="text-sm">
              <b>{row.booking.code}</b> — Level {row.approval.level} —{" "}
              {new Date(row.booking.startAt).toLocaleString()} →{" "}
              {new Date(row.booking.endAt).toLocaleString()}
            </div>
            <div className="text-sm">Purpose: {row.booking.purpose}</div>
            <div className="flex gap-2 pt-2">
              <input
                className="h-8 rounded-md border px-2 text-sm"
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (optional)"
                value={note}
              />
              <button
                className="h-8 rounded-md bg-emerald-600 px-3 text-white"
                onClick={async () => {
                  await decide({
                    asUserId: asUserId as any,
                    bookingApprovalId: row.approval._id,
                    decision: "approved",
                    note,
                  });
                  setNote("");
                  refetch();
                }}
              >
                Approve
              </button>
              <button
                className="h-8 rounded-md bg-rose-600 px-3 text-white"
                onClick={async () => {
                  await decide({
                    asUserId: asUserId as any,
                    bookingApprovalId: row.approval._id,
                    decision: "rejected",
                    note,
                  });
                  setNote("");
                  refetch();
                }}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
