import {
  Bell,
  ChevronDown,
  LogOut,
  Search,
  Settings,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

type HeaderProps = {
  user?: {
    name: string;
    email: string;
    role: string;
  };
  onLogout?: () => void;
};

export function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="-translate-y-1/2 absolute top-1/2 left-2 h-4 w-4 text-muted-foreground" />
          <input
            className="h-9 w-[300px] rounded-md border border-input bg-background pr-3 pl-8 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Search vehicles, bookings..."
            type="search"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <Button size="icon" variant="ghost">
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notifications</span>
        </Button>

        {/* User menu */}
        {user ? (
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
                {getInitials(user.name)}
              </div>
              <div className="hidden text-sm md:block">
                <div className="font-medium">{user.name}</div>
                <div className="text-muted-foreground text-xs capitalize">
                  {user.role.replace("_", " ")}
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="h-6 w-px bg-border" />

            <div className="flex items-center space-x-1">
              <Button size="icon" variant="ghost">
                <Settings className="h-4 w-4" />
                <span className="sr-only">Settings</span>
              </Button>

              <Button onClick={onLogout} size="icon" variant="ghost">
                <LogOut className="h-4 w-4" />
                <span className="sr-only">Logout</span>
              </Button>
            </div>
          </div>
        ) : (
          <Button size="icon" variant="ghost">
            <User className="h-4 w-4" />
            <span className="sr-only">Login</span>
          </Button>
        )}
      </div>
    </header>
  );
}
