"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronRight,
  Download,
  Home,
  LogOut,
  LucideIcon,
  Menu,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { ROLE_LABELS } from "@/presentation/components/navbar-config";
import { LogoutConfirmModal } from "@/presentation/components/logout-confirm-modal";

export interface DashboardNavItem {
  label: string;
  href: string;
  Icon: LucideIcon;
  exact?: boolean;
  badgeCount?: number;
}

export interface DashboardNavSection {
  title: string;
  items: DashboardNavItem[];
}

interface DashboardShellProps {
  portalLabel: string;
  sections: DashboardNavSection[];
  profileHref?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  portalLabel,
  sections,
  profileHref,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const [menuFilter, setMenuFilter] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsLogoutModalOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileDrawerOpen(false);
        setMenuFilter("");
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredSections = useMemo(() => {
    const q = menuFilter.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) =>
          item.label.toLowerCase().includes(q)
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [sections, menuFilter]);

  function handleOpenLogoutModal() {
    setIsMobileDrawerOpen(false);
    setIsLogoutModalOpen(true);
  }

  const userName = session?.user?.name || "Pengguna VillaStay";
  const userEmail = session?.user?.email || "";
  const userRoleLabel = session?.user?.role
    ? ROLE_LABELS[session.user.role]
    : portalLabel;
  const userInitial = (userName || userEmail || "V").charAt(0).toUpperCase();

  function renderSidebarContent(onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between bg-white">
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Header Brand */}
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <Link
              href="/villas"
              onClick={onNavigate}
              className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-primary text-white shadow-2xs">
                <Home aria-hidden="true" strokeWidth={2} className="h-4 w-4" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[14px] font-bold tracking-tight text-pine-dark">
                  VillaStay
                </span>
                <span className="text-[11px] font-medium text-pine-muted">
                  {portalLabel}
                </span>
              </span>
            </Link>

            {onNavigate && (
              <button
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={onNavigate}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft text-pine-dark hover:bg-surface-page lg:hidden"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Pencarian Cepat Menu Sidebar */}
          <div className="px-3.5 pb-3">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-pine-muted"
              />
              <input
                ref={!onNavigate ? searchInputRef : undefined}
                type="search"
                value={menuFilter}
                onChange={(e) => setMenuFilter(e.target.value)}
                placeholder="Cari menu..."
                aria-label="Cari menu navigasi"
                className="h-8 w-full rounded-lg border border-border-soft bg-surface-page/80 pr-11 pl-8 text-xs text-pine-dark placeholder:text-pine-muted/75 focus:border-teal-primary focus:bg-white focus:outline-none"
              />
              <kbd className="pointer-events-none absolute right-2 rounded border border-border-soft bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-pine-muted">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Daftar Menu Navigasi */}
          <nav
            aria-label={`Navigasi ${portalLabel}`}
            className="flex-1 space-y-5 overflow-y-auto px-3 py-2"
          >
            {filteredSections.length === 0 ? (
              <p className="px-2.5 py-4 text-center text-xs text-pine-muted">
                Menu tidak ditemukan
              </p>
            ) : (
              filteredSections.map((section) => (
                <div key={section.title}>
                  <p className="px-2.5 text-[10px] font-semibold tracking-wider text-pine-muted/80 uppercase">
                    {section.title}
                  </p>
                  <ul className="mt-1.5 space-y-0.5">
                    {section.items.map(
                      ({ label, href, Icon, exact, badgeCount }) => {
                        const isActive = exact
                          ? pathname === href
                          : pathname === href ||
                          pathname.startsWith(`${href}/`);

                        return (
                          <li key={href}>
                            <Link
                              href={href}
                              onClick={onNavigate}
                              aria-current={isActive ? "page" : undefined}
                              className={`group flex min-h-[38px] items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${isActive
                                ? "bg-teal-tint/85 font-semibold text-teal-primary"
                                : "font-medium text-pine-dark/85 hover:bg-surface-page hover:text-pine-dark"
                                }`}
                            >
                              <span className="flex items-center gap-2.5 truncate">
                                <Icon
                                  aria-hidden="true"
                                  strokeWidth={isActive ? 2.1 : 1.75}
                                  className={`h-4 w-4 shrink-0 transition-colors ${isActive
                                    ? "text-teal-primary"
                                    : "text-pine-muted group-hover:text-pine-dark"
                                    }`}
                                />
                                <span className="truncate">{label}</span>
                              </span>

                              {typeof badgeCount === "number" &&
                                badgeCount > 0 && (
                                  <span
                                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tabular-nums ${isActive
                                      ? "bg-teal-primary text-white"
                                      : "border border-border-soft bg-surface-page text-pine-muted"
                                      }`}
                                  >
                                    {badgeCount > 99 ? "99+" : badgeCount}
                                  </span>
                                )}
                            </Link>
                          </li>
                        );
                      }
                    )}
                  </ul>
                </div>
              ))
            )}
          </nav>
        </div>

        {/* Footer Profil Minimalis */}
        <div className="border-t border-border-soft px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            {profileHref ? (
              <Link
                href={profileHref}
                onClick={onNavigate}
                title="Buka pengaturan profil"
                className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 transition-colors hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-teal-primary"
              >
                {session?.user?.image ? (
                  <img
                    src={session.user.image}
                    alt={`Avatar ${userName}`}
                    width={32}
                    height={32}
                    className="h-8 w-8 shrink-0 rounded-full border border-border-soft object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-tint text-xs font-bold text-teal-primary ring-1 ring-teal-primary/20">
                    {userInitial}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-pine-dark">
                    {userName}
                  </p>
                  <p className="truncate text-[11px] text-pine-muted">
                    {userEmail || userRoleLabel}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex min-w-0 items-center gap-2.5">
                {session?.user?.image ? (
                  <img
                    src={session.user.image}
                    alt={`Avatar ${userName}`}
                    width={32}
                    height={32}
                    className="h-8 w-8 shrink-0 rounded-full border border-border-soft object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-tint text-xs font-bold text-teal-primary ring-1 ring-teal-primary/20">
                    {userInitial}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-pine-dark">
                    {userName}
                  </p>
                  <p className="truncate text-[11px] text-pine-muted">
                    {userEmail || userRoleLabel}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenLogoutModal}
              title="Keluar dari akun"
              aria-label="Keluar dari akun"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-teal-primary"
            >
              <LogOut aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-page p-2.5 text-pine-dark sm:p-4">
      {/* Kartu Sidebar Mengambang (Desktop) */}
      <aside
        aria-label={`Sidebar ${portalLabel}`}
        className="fixed top-4 bottom-4 left-4 z-30 hidden w-[244px] overflow-hidden rounded-2xl border border-border-soft bg-white shadow-[0_1px_3px_rgba(19,42,46,0.04),0_8px_20px_-8px_rgba(19,42,46,0.06)] lg:block"
      >
        {renderSidebarContent()}
      </aside>

      {/* Laci Navigasi Mengambang (Seluler) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setIsMobileDrawerOpen(false)}
            className="fixed inset-0 bg-pine-dark/35 backdrop-blur-[1px]"
          />
          <aside
            id="dashboard-mobile-drawer"
            aria-label={`Menu ${portalLabel}`}
            className="fixed top-3 bottom-3 left-3 z-10 w-[264px] max-w-[85vw] overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xl"
          >
            {renderSidebarContent(() => setIsMobileDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Wrapper Kartu Konten Utama Mengambang (Terpisah 16px dari Sidebar) */}
      <div className="lg:pl-[260px]">
        <div className="min-h-[calc(100vh-1.25rem)] overflow-hidden rounded-2xl border border-border-soft bg-white shadow-[0_1px_3px_rgba(19,42,46,0.04),0_8px_20px_-8px_rgba(19,42,46,0.06)] sm:min-h-[calc(100vh-2rem)]">
          {/* Bilah Atas Seluler di dalam Kartu Konten */}
          <div className="sticky top-0 z-20 flex h-13 items-center justify-between border-b border-border-soft bg-white/95 px-4 backdrop-blur-xs lg:hidden">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-expanded={isMobileDrawerOpen}
                aria-controls="dashboard-mobile-drawer"
                aria-label="Buka menu navigasi dashboard"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-teal-primary"
              >
                <Menu aria-hidden="true" className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-pine-dark">
                VillaStay ·{" "}
                <span className="font-medium text-teal-primary">
                  {portalLabel}
                </span>
              </span>
            </div>
          </div>

          {children}
        </div>
      </div>
      
      {/* Modal Konfirmasi Keluar Akun */}
      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        userName={userName}
        userEmail={userEmail}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </div>
  );
}

interface DashboardPageHeaderProps {
  breadcrumbs: string[];
  title: string;
  description?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onExportCsv?: () => void;
  exportLabel?: string;
  primaryAction?: React.ReactNode;
}

export function DashboardPageHeader({
  breadcrumbs,
  title,
  description,
  onRefresh,
  isRefreshing = false,
  onExportCsv,
  exportLabel = "Ekspor CSV",
  primaryAction,
}: DashboardPageHeaderProps) {
  return (
    <header className="border-b border-border-soft bg-white">
      <div className="mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-7">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-pine-muted"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span
                key={`${crumb}-${idx}`}
                className="inline-flex items-center gap-1.5"
              >
                {idx > 0 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="h-3 w-3 text-pine-muted/60"
                  />
                )}
                <span className={isLast ? "font-medium text-pine-dark" : ""}>
                  {crumb}
                </span>
              </span>
            );
          })}
        </nav>

        {/* Judul & Kontrol Aksi */}
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-pine-dark sm:text-xl">
              {title}
            </h1>
            {description && (
              <p className="mt-0.5 text-xs text-pine-muted sm:text-[13px]">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onExportCsv && (
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
              >
                <Download
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 text-pine-muted"
                />
                <span>{exportLabel}</span>
              </button>
            )}

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                title="Segarkan data"
                aria-label="Segarkan data"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
              >
                <RefreshCw
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin text-teal-primary" : ""
                    }`}
                />
              </button>
            )}

            {primaryAction}
          </div>
        </div>
      </div>
    </header>
  );
}