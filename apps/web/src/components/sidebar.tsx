import {
  BarChart3,
  Calendar,
  Car,
  CheckSquare,
  FileText,
  Fuel,
  Home,
  Settings,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  currentPath?: string;
  userRole?: string;
}

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
    roles: ["admin", "approver", "employee", "pool_manager", "driver"],
  },
  {
    name: "Vehicles",
    href: "/vehicles",
    icon: Car,
    roles: ["admin", "pool_manager"],
  },
  {
    name: "Bookings",
    href: "/bookings",
    icon: Calendar,
    roles: ["admin", "approver", "employee", "pool_manager", "driver"],
  },
  {
    name: "Approvals",
    href: "/approvals",
    icon: CheckSquare,
    roles: ["admin", "approver"],
  },
  {
    name: "Fleet Monitoring",
    href: "/fleet",
    icon: Wrench,
    roles: ["admin", "pool_manager"],
  },
  {
    name: "Fuel Management",
    href: "/fuel",
    icon: Fuel,
    roles: ["admin", "pool_manager", "driver"],
  },
  {
    name: "Reports",
    href: "/reports",
    icon: FileText,
    roles: ["admin", "approver", "pool_manager"],
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    roles: ["admin", "pool_manager"],
  },
  {
    name: "Users",
    href: "/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["admin", "approver", "employee", "pool_manager", "driver"],
  },
];

export function Sidebar({
  currentPath = "/",
  userRole = "employee",
}: SidebarProps) {
  const filteredItems = navigationItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <div className="bg-background flex h-full w-64 flex-col border-r">
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-xl font-semibold">FloCloK</h1>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.href;

          return (
            <Button
              asChild
              className={cn(
                "w-full justify-start",
                isActive && "bg-accent text-accent-foreground"
              )}
              key={item.href}
              variant={isActive ? "secondary" : "ghost"}
            >
              <a href={item.href}>
                <Icon className="mr-2 h-4 w-4" />
                {item.name}
              </a>
            </Button>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="text-muted-foreground text-xs">
          Vehicle Booking System v1.0
        </div>
      </div>
    </div>
  );
}
