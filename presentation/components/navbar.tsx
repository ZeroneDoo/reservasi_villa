"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Building2,
  CalendarCheck,
  CalendarRange,
  ChevronDown,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MessageCircleMore,
  MessageSquare,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useUnreadMessagesCount } from "@/presentation/modules/chat/hooks/use-chat";
import { ROLE_LABELS, ROLE_NAV_ITEMS } from "./navbar-config";
import { LogoutConfirmModal } from "./logout-confirm-modal";

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-white">
      <div className="app-container flex h-[64px] items-center justify-between gap-4">
        <Link
          href="/villas"
          className="inline-flex min-h-[44px] items-center gap-2 text-xl font-bold tracking-tight text-teal-primary"
        >
          <Home aria-hidden="true" strokeWidth={2.2} className="h-5 w-5 shrink-0" />
          <span>VillaStay</span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-2 md:flex">
          <Link
            href="/villas"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-medium text-pine-dark"
          >
            <LayoutGrid aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Katalog Villa</span>
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <div
            aria-hidden="true"
            className="h-11 w-28 animate-pulse rounded-full bg-teal-mist"
          />
        </div>
      </div>
    </header>
  );
}

function getMenuIcon(href: string) {
  if (href === "/profile") return User;
  if (href === "/owner" || href.startsWith("/owner/")) return LayoutDashboard;
  if (href === "/reservations") return CalendarRange;
  if (href === "/surveys") return CalendarCheck;
  if (href === "/conversations") return MessageSquare;
  return LayoutGrid;
}

function NavbarContent() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Tutup semua menu saat berpindah halaman. Dilakukan saat render
  // (bukan di dalam useEffect) agar tidak memicu render berantai.
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsLogoutModalOpen(false);
  }

  const userRole = session?.user?.role;
  const canUseChat =
    status === "authenticated" &&
    (userRole === "CUSTOMER" || userRole === "OWNER");

  const unreadCount = useUnreadMessagesCount(canUseChat);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsUserMenuOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleOpenLogoutModal() {
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    setIsLogoutModalOpen(true);
  }

  const isCatalogActive =
    pathname === "/villas" || pathname.startsWith("/villas/");
  const isConversationsActive =
    pathname === "/conversations" || pathname.startsWith("/conversations/");

  const availableRoleMenus = userRole
    ? (ROLE_NAV_ITEMS[userRole] || []).filter(
        (item) => item.isAvailable && item.href !== "/conversations"
      )
    : [];

  const userInitial = (
    session?.user?.name ||
    session?.user?.email ||
    "U"
  )
    .charAt(0)
    .toUpperCase();

  const chatAriaLabel =
    unreadCount > 0
      ? `Pesan & Negosiasi (${unreadCount} pesan belum terbaca)`
      : "Pesan & Negosiasi";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-soft bg-white">
        <div className="app-container flex h-[64px] items-center justify-between gap-4">
          {/* Kiri: Brand VillaStay */}
          <Link
            href="/villas"
            className="inline-flex min-h-[44px] items-center gap-2 text-xl font-bold tracking-tight text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <Home aria-hidden="true" strokeWidth={2.2} className="h-5 w-5 shrink-0" />
            <span>VillaStay</span>
          </Link>

          {/* Tengah: Menu Utama */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-2 md:flex"
          >
            <Link
              href="/villas"
              aria-current={isCatalogActive ? "page" : undefined}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                isCatalogActive
                  ? "bg-teal-tint font-bold text-teal-primary"
                  : "font-medium text-pine-dark hover:bg-teal-mist hover:text-teal-primary"
              }`}
            >
              <LayoutGrid aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Katalog Villa</span>
            </Link>
          </nav>

          {/* Kanan: Autentikasi atau Shortcut Pesan + Pembatas Vertikal + Profil */}
          <div className="hidden items-center gap-3 md:flex">
            {status === "loading" && (
              <div
                aria-hidden="true"
                className="h-11 w-28 animate-pulse rounded-full bg-teal-mist"
              />
            )}

            {status === "unauthenticated" && (
              <>
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] min-w-[96px] items-center justify-center gap-2 rounded-lg border border-teal-primary bg-white px-4 text-sm font-semibold text-teal-primary transition-colors hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                >
                  <LogIn aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Masuk</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] min-w-[96px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                >
                  <UserPlus aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Daftar</span>
                </Link>
              </>
            )}

            {status === "authenticated" && userRole === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-tint px-3.5 text-xs font-bold text-teal-primary ring-1 ring-teal-primary/25 transition-colors hover:bg-teal-primary hover:text-white"
              >
                <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Panel Admin</span>
              </Link>
            )}

            {status === "authenticated" && userRole === "OWNER" && (
              <Link
                href="/owner"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-tint px-3.5 text-xs font-bold text-teal-primary ring-1 ring-teal-primary/25 transition-colors hover:bg-teal-primary hover:text-white"
              >
                <Building2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Portal Owner</span>
              </Link>
            )}

            {status === "authenticated" && session?.user && (
              <div className="flex items-center gap-2.5">
                {canUseChat && (
                  <>
                    <Link
                      href="/conversations"
                      aria-label={chatAriaLabel}
                      aria-current={isConversationsActive ? "page" : undefined}
                      title="Pesan & Negosiasi"
                      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                        isConversationsActive
                          ? "border-teal-primary/30 bg-teal-tint text-teal-primary"
                          : "border-transparent text-pine-dark hover:bg-teal-mist hover:text-teal-primary"
                      }`}
                    >
                      <MessageCircleMore aria-hidden="true" className="h-5 w-5 shrink-0" />
                      {unreadCount > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta-accent px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
                        >
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </Link>

                    <span
                      aria-hidden="true"
                      className="h-6 w-px bg-border-soft"
                    />
                  </>
                )}

                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label={`Menu profil ${session.user.name || "pengguna"}`}
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="menu"
                    aria-controls="desktop-user-menu"
                    onClick={() => setIsUserMenuOpen((prev) => !prev)}
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-border-soft bg-white py-1 pl-1.5 pr-3 text-sm font-semibold text-pine-dark transition-colors hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-primary text-xs font-bold text-white">
                      {userInitial}
                    </span>
                    <span className="max-w-[120px] truncate">
                      {session.user.name?.split(" ")[0] || "Akun"}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 text-pine-muted transition-transform duration-150 ${
                        isUserMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isUserMenuOpen && (
                    <div
                      id="desktop-user-menu"
                      role="menu"
                      className="absolute right-0 mt-2 w-64 rounded-xl border border-border-soft bg-white p-2 shadow-[0_8px_24px_rgba(19,42,46,0.12)]"
                    >
                      <div className="border-b border-border-soft px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-pine-dark">
                          {session.user.name || "Pengguna"}
                        </p>
                        <p className="truncate text-xs text-pine-muted">
                          {session.user.email}
                        </p>
                        <span className="mt-1.5 inline-block rounded-full bg-teal-tint px-2.5 py-0.5 text-xs font-semibold text-teal-primary">
                          {ROLE_LABELS[session.user.role]}
                        </span>
                      </div>

                      {availableRoleMenus.length > 0 && (
                        <div className="space-y-1 border-b border-border-soft py-1.5">
                          {availableRoleMenus.map((item) => {
                            const ItemIcon = getMenuIcon(item.href);
                            const isActive =
                              pathname === item.href ||
                              pathname.startsWith(`${item.href}/`);

                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                role="menuitem"
                                aria-current={isActive ? "page" : undefined}
                                className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-teal-primary ${
                                  isActive
                                    ? "bg-teal-tint font-bold text-teal-primary"
                                    : "font-medium text-pine-dark hover:bg-teal-mist hover:text-teal-primary"
                                }`}
                              >
                                <ItemIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      <div className="pt-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleOpenLogoutModal}
                          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
                        >
                          <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
                          <span>Keluar dari Akun</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Tombol Toggle Seluler */}
          <button
            type="button"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
            }
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-sm font-semibold text-pine-dark hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-teal-primary md:hidden"
          >
            {isMobileMenuOpen ? (
              <>
                <X aria-hidden="true" className="h-4 w-4" />
                <span>Tutup</span>
              </>
            ) : (
              <>
                <Menu aria-hidden="true" className="h-4 w-4" />
                {canUseChat && unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta-accent px-1.5 text-[11px] font-bold text-white"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </>
            )}
          </button>
        </div>

        {/* Laci Navigasi Seluler */}
        {isMobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-border-soft bg-white px-4 py-4 md:hidden"
          >
            <nav aria-label="Navigasi seluler" className="space-y-1">
              <Link
                href="/villas"
                aria-current={isCatalogActive ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                  isCatalogActive
                    ? "bg-teal-tint font-bold text-teal-primary"
                    : "font-medium text-pine-dark hover:bg-teal-mist"
                }`}
              >
                <LayoutGrid aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>Katalog Villa</span>
              </Link>

              {canUseChat && (
                <Link
                  href="/conversations"
                  aria-current={isConversationsActive ? "page" : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    isConversationsActive
                      ? "bg-teal-tint font-bold text-teal-primary"
                      : "font-medium text-pine-dark hover:bg-teal-mist"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <MessageCircleMore aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>Pesan &amp; Negosiasi</span>
                  </span>
                  {unreadCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta-accent px-1.5 text-[11px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              )}
            </nav>

            <div className="mt-4 border-t border-border-soft pt-4">
              {status === "unauthenticated" && (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-teal-primary bg-white px-4 text-sm font-semibold text-teal-primary"
                  >
                    <LogIn aria-hidden="true" className="h-4 w-4" />
                    <span>Masuk</span>
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white"
                  >
                    <UserPlus aria-hidden="true" className="h-4 w-4" />
                    <span>Daftar</span>
                  </Link>
                </div>
              )}

              {status === "authenticated" && session?.user && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 rounded-lg border border-border-soft bg-teal-mist p-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-primary text-sm font-bold text-white">
                      {userInitial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-pine-dark">
                        {session.user.name || "Pengguna"}
                      </p>
                      <p className="truncate text-xs text-pine-muted">
                        {session.user.email}
                      </p>
                    </div>
                  </div>

                  {availableRoleMenus.length > 0 && (
                    <div className="space-y-1 rounded-xl border border-border-soft bg-white p-1.5">
                      {availableRoleMenus.map((item) => {
                        const ItemIcon = getMenuIcon(item.href);
                        const isActive =
                          pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                              isActive
                                ? "bg-teal-tint font-bold text-teal-primary"
                                : "font-medium text-pine-dark hover:bg-teal-mist"
                            }`}
                          >
                            <ItemIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenLogoutModal}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700"
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                    <span>Keluar dari Akun</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        userName={session?.user?.name}
        userEmail={session?.user?.email}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarContent />
    </Suspense>
  );
}