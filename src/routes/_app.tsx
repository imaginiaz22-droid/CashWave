import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";

export const Route = createFileRoute("/_app")({
  beforeLoad: ({ context }) => {
    if (!context.session) {
      throw redirect({ to: "/login" });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppSidebar />
      <div className="lg:pl-[260px]">
        <TopNav />
        <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
