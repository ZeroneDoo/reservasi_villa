"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

function AppShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboardRoute =
    pathname.startsWith("/owner") || pathname.startsWith("/admin");

  if (isDashboardRoute) {
    return <div className="min-h-screen bg-surface-page">{children}</div>;
  }

  return <div className="flex-1">{children}</div>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex-1">{children}</div>}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}