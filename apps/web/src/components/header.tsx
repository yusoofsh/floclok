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

interface HeaderProps {
  onLogout?: () => void;
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

export function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="bg-background flex h-16 items-center justify-between border-b px-6">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2" />
          <input
            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring h-9 w-[300px] rounded-md border pr-3 pl-8 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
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
              <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full text-xs">
                {getInitials(user.name)}
              </div>
              <div className="hidden text-sm md:block">
                <div className="font-medium">{user.name}</div>
                <div className="text-muted-foreground text-xs capitalize">
                  {user.role.replace("_", " ")}
                </div>
              </div>
              <ChevronDown className="text-muted-foreground h-4 w-4" />
            </div>

            <div className="bg-border h-6 w-px" />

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
