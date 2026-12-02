import { authOptions } from "@/lib/auth/auth-options";
import { Footer } from "@/presentation/components/footer";
import { Navbar } from "@/presentation/components/navbar";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function CustomerSessionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}

function CustomerPortalFallback() {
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

export default function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<CustomerPortalFallback />}>
      <CustomerSessionGuard>{children}</CustomerSessionGuard>
    </Suspense>
  );
}