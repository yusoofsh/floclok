import { convexQuery } from "@convex-dev/react-query";
import { api } from "@floclok/backend/convex/_generated/api";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCurrentUserId } from "@/lib/user";

export default function UserSwitcher() {
  const { data: users } = useSuspenseQuery(convexQuery(api.users.list, {}));
  const { id, set } = useCurrentUserId();
  return (
    <select
      className="h-8 rounded-md border px-2 text-sm"
      onChange={(e) => set(e.target.value)}
      value={id ?? ""}
    >
      <option disabled value="">
        Select user…
      </option>
      {users.map((u) => (
        <option key={u._id} value={String(u._id)}>
          {u.name} ({u.role})
        </option>
      ))}
    </select>
  );
}
