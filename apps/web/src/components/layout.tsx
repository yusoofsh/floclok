import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";

type MainLayoutProps = {
  children: React.ReactNode;
  currentPath?: string;
  user?: {
    name: string;
    email: string;
    role: string;
  };
  onLogout?: () => void;
};

export function MainLayout({
  children,
  currentPath,
  user,
  onLogout,
}: MainLayoutProps) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPath={currentPath} userRole={user?.role} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onLogout={onLogout} user={user} />

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
