import { Link } from "@tanstack/react-router";
import UserSwitcher from "./user-switcher";

export default function Header() {
  const links = [
    { to: "/", label: "Home" },
    { to: "/bookings", label: "Bookings" },
    { to: "/approvals", label: "Approvals" },
    { to: "/reports", label: "Reports" },
  ] as const;

  return (
    <div>
      <div className="flex flex-row items-center justify-between px-2 py-1">
        <nav className="flex gap-4 text-lg">
          {links.map(({ to, label }) => {
            return (
              <Link className="[&.active]:font-semibold" key={to} to={to}>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <UserSwitcher />
        </div>
      </div>
      <hr />
    </div>
  );
}
