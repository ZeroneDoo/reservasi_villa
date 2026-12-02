"use client";

import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboardRoute =
    pathname.startsWith("/owner") || pathname.startsWith("/admin");

  if (isDashboardRoute) {
    return <div className="min-h-screen bg-surface-page">{children}</div>;
  }

  return (
    <>
      <div className="flex-1">{children}</div>
    </>
  );
}