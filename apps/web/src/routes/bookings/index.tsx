import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/bookings/")({
  component: BookingsList,
});

function BookingsList() {
  const { data: rows } = useSuspenseQuery(convexQuery(api.bookings.list, {}));
  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-semibold text-xl">Bookings</h1>
        <Link className="underline" to="/bookings/new">
          New Booking
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Code</th>
              <th>Period</th>
              <th>Status</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr className="border-b hover:bg-accent/40" key={b._id}>
                <td className="py-2">
                  <Link
                    className="underline"
                    params={{ id: String(b._id) }}
                    to="/bookings/$id"
                  >
                    {b.code}
                  </Link>
                </td>
                <td>
                  {new Date(b.startAt).toLocaleString()} →{" "}
                  {new Date(b.endAt).toLocaleString()}
                </td>
                <td>{b.status}</td>
                <td>{b.currentLevel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
