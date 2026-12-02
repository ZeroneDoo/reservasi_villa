import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { OwnerDashboardShell } from "@/presentation/modules/owner/components/owner-dashboard-shell";
import { authOptions } from "@/lib/auth/auth-options";

async function OwnerSessionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }
  if (session.user.role !== "OWNER") {
    redirect("/become-owner");
  }

  return <OwnerDashboardShell>{children}</OwnerDashboardShell>;
}

function OwnerPortalFallback() {
  return (
    <div className="mx-auto max-w-340 space-y-5 px-4 py-6 sm:px-6 lg:px-7">
      <div className="h-12 w-56 animate-pulse rounded-xl bg-white" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-24 animate-pulse rounded-xl border border-border-soft bg-white"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-border-soft bg-white" />
    </div>
  );
}

export default function OwnerPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<OwnerPortalFallback />}>
      <OwnerSessionGuard>{children}</OwnerSessionGuard>
    </Suspense>
  );
}