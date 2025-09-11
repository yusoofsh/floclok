import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { useCurrentUserId } from "@/lib/user";

export const Route = createFileRoute("/bookings/new")({
  component: NewBooking,
});

function NewBooking() {
  const nav = useNavigate();
  const { id: asUserId } = useCurrentUserId();
  const { data: regions } = useSuspenseQuery(
    convexQuery(api.masters.regions, {})
  );
  const [regionId, setRegionId] = useState<string>(regions[0]?._id ?? "");
  const { data: vehicles } = useSuspenseQuery(
    convexQuery(api.masters.vehicles, { regionId })
  );
  const { data: drivers } = useSuspenseQuery(
    convexQuery(api.masters.drivers, { regionId })
  );
  const { data: users } = useSuspenseQuery(convexQuery(api.users.list, {}));

  const createDraft = useMutation(api.bookings.createDraft);
  const setApprovers = useMutation(api.bookings.setApprovers);
  const submit = useMutation(api.bookings.submit);

  const [state, setState] = useState({
    vehicleId: "",
    driverId: "",
    startAt: "",
    endAt: "",
    purpose: "",
    destination: "",
    approverIds: [] as string[],
  });

  async function handleSave() {
    if (!asUserId) return alert("Select user first.");
    if (state.approverIds.length < 2) return alert("Minimal 2 approvers.");
    const startAt = new Date(state.startAt).getTime();
    const endAt = new Date(state.endAt).getTime();
    const bookingId = await createDraft({
      asUserId: asUserId as any,
      payload: {
        regionId: regionId as any,
        vehicleId: state.vehicleId as any,
        driverId: state.driverId as any,
        startAt,
        endAt,
        purpose: state.purpose,
        destination: state.destination,
      },
    });
    await setApprovers({
      asUserId: asUserId as any,
      bookingId: bookingId as any,
      approverIds: state.approverIds as any,
    });
    await submit({ asUserId: asUserId as any, bookingId: bookingId as any });
    nav({ to: "/bookings/$id", params: { id: String(bookingId) } });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="font-semibold text-xl">New Booking</h1>

      <div className="grid gap-3">
        <label className="grid gap-1">
          <span className="text-sm">Region</span>
          <select
            className="h-9 rounded-md border px-2"
            onChange={(e) => setRegionId(e.target.value)}
            value={regionId}
          >
            {regions.map((r) => (
              <option key={r._id} value={String(r._id)}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Vehicle</span>
          <select
            className="h-9 rounded-md border px-2"
            onChange={(e) =>
              setState((s) => ({ ...s, vehicleId: e.target.value }))
            }
            value={state.vehicleId}
          >
            <option value="">Select…</option>
            {vehicles.map((v) => (
              <option key={v._id} value={String(v._id)}>
                {v.plateNumber} ({v.type})
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Driver</span>
          <select
            className="h-9 rounded-md border px-2"
            onChange={(e) =>
              setState((s) => ({ ...s, driverId: e.target.value }))
            }
            value={state.driverId}
          >
            <option value="">Select…</option>
            {drivers.map((d) => (
              <option key={d._id} value={String(d._id)}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm">Start</span>
            <input
              className="h-9 rounded-md border px-2"
              onChange={(e) =>
                setState((s) => ({ ...s, startAt: e.target.value }))
              }
              type="datetime-local"
              value={state.startAt}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm">End</span>
            <input
              className="h-9 rounded-md border px-2"
              onChange={(e) =>
                setState((s) => ({ ...s, endAt: e.target.value }))
              }
              type="datetime-local"
              value={state.endAt}
            />
          </label>
        </div>

        <label className="grid gap-1">
          <span className="text-sm">Purpose</span>
          <input
            className="h-9 rounded-md border px-2"
            onChange={(e) =>
              setState((s) => ({ ...s, purpose: e.target.value }))
            }
            value={state.purpose}
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Destination</span>
          <input
            className="h-9 rounded-md border px-2"
            onChange={(e) =>
              setState((s) => ({ ...s, destination: e.target.value }))
            }
            value={state.destination}
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Approvers (ordered L1 → Ln)</span>
          <select
            className="min-h-28 rounded-md border p-2"
            multiple
            onChange={(e) =>
              setState((s) => ({
                ...s,
                approverIds: Array.from(e.target.selectedOptions).map(
                  (o) => o.value
                ),
              }))
            }
            value={state.approverIds}
          >
            {users
              .filter((u) => u.role === "approver")
              .map((u) => (
                <option key={u._id} value={String(u._id)}>
                  {u.name}
                </option>
              ))}
          </select>
          <span className="text-muted-foreground text-xs">
            Hold Cmd/Ctrl to multi-select. Order is preserved by selection order
            on most browsers; you can fine-tune later in detail view.
          </span>
        </label>

        <div className="pt-2">
          <button
            className="h-9 rounded-md bg-primary px-4 text-primary-foreground"
            onClick={handleSave}
          >
            Submit for Approval
          </button>
        </div>
      </div>
    </div>
  );
}
