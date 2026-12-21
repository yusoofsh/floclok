import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";

interface MainLayoutProps {
  children: React.ReactNode;
  currentPath?: string;
  onLogout?: () => void;
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

export function MainLayout({
  children,
  currentPath,
  user,
  onLogout,
}: MainLayoutProps) {
  return (
    <div className="bg-background flex h-screen">
      <Sidebar currentPath={currentPath} userRole={user?.role} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onLogout={onLogout} user={user} />

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
