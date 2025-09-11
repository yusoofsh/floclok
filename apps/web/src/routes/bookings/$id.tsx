import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/bookings/$id")({
  component: BookingDetail,
});

function BookingDetail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(convexQuery(api.bookings.detail, { id }));
  if (!data) return <div className="p-4">Not found.</div>;
  const { booking, approvals } = data;
  return (
    <div className="mx-auto max-w-3xl space-y-3 p-4">
      <h1 className="font-semibold text-xl">Booking {booking.code}</h1>
      <div className="text-sm">
        Status: <b>{booking.status}</b> (Level {booking.currentLevel})
      </div>
      <div className="text-sm">
        Period: {new Date(booking.startAt).toLocaleString()} →{" "}
        {new Date(booking.endAt).toLocaleString()}
      </div>
      <div className="text-sm">Purpose: {booking.purpose}</div>
      <div className="text-sm">Destination: {booking.destination ?? "-"}</div>

      <div className="mt-4">
        <h2 className="font-semibold">Approvals</h2>
        <ol className="list-decimal pl-6">
          {approvals.map((a) => (
            <li className="py-1" key={a._id}>
              Level {a.level} — {a.status}{" "}
              {a.decidedAt ? `(${new Date(a.decidedAt).toLocaleString()})` : ""}
              {a.note ? ` — ${a.note}` : ""}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
