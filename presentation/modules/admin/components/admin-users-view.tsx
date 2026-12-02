"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  FileSpreadsheet,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardPageHeader } from "@/presentation/modules/dashboard/components/dashboard-shell";
import {
  DashboardStatCard,
  DashboardStatGroup,
} from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  AdminUserItem,
  useAdminUsers,
  useUpdateAdminUserStatus,
} from "../hooks/use-admin-portal";

function formatShortDate(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getUserStatusMeta(status: AdminUserItem["status"]) {
  if (status === "ACTIVE") {
    return {
      label: "Aktif",
      badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
      dotClass: "bg-teal-primary",
    };
  }
  if (status === "SUSPENDED") {
    return {
      label: "Ditangguhkan",
      badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
      dotClass: "bg-amber-500",
    };
  }
  return {
    label: "Diblokir",
    badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  };
}

export function AdminUsersView() {
  const toast = useToast();
  const {
    data: users = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminUsers();
  const updateStatusMutation = useUpdateAdminUserStatus();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        u.email.toLowerCase().includes(q) ||
        (u.profile?.fullName || "").toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, searchQuery, roleFilter]);

  const pageSize = 10;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleChangeStatus(
    user: AdminUserItem,
    status: "ACTIVE" | "SUSPENDED" | "BANNED"
  ) {
    try {
      await updateStatusMutation.mutateAsync({ userId: user.id, status });
      toast.success(
        "Status pengguna diperbarui",
        `Akun ${user.email} kini berstatus ${getUserStatusMeta(status).label}.`
      );
    } catch (err) {
      toast.error(
        "Gagal mengubah status akun",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "direktori-pengguna-villastay.csv",
      ["Nama Lengkap", "Email", "Nomor HP", "Peran", "Bergabung", "Status"],
      filtered.map((u) => [
        u.profile?.fullName || "-",
        u.email,
        u.profile?.phoneNumber || "-",
        u.role,
        formatShortDate(u.createdAt),
        getUserStatusMeta(u.status).label,
      ])
    );
  }

  const activeUsers = users.filter((u) => u.status === "ACTIVE").length;
  const suspendedUsers = users.filter((u) => u.status === "SUSPENDED").length;
  const bannedUsers = users.filter((u) => u.status === "BANNED").length;

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Kelola Pengguna"]}
        title="Manajemen Akun Pengguna"
        description="Awasi peran dan status akses seluruh akun Customer, Owner, dan Administrator."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        <DashboardStatGroup title="Ringkasan Akun Pengguna">
          <DashboardStatCard
            label="Total Akun"
            value={users.length}
            helperText="Seluruh pengguna terdaftar"
            Icon={Users}
            tone="teal"
          />
          <DashboardStatCard
            label="Akun Aktif"
            value={activeUsers}
            helperText="Dapat bertransaksi normal"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Ditangguhkan"
            value={suspendedUsers}
            helperText="Akses dibatasi sementara"
            Icon={ShieldAlert}
            tone="amber"
          />
          <DashboardStatCard
            label="Diblokir"
            value={bannedUsers}
            helperText="Akses ditutup permanen"
            Icon={Ban}
            tone="terracotta"
          />
        </DashboardStatGroup>

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-xl border border-border-soft bg-white" />
        ) : isError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-white p-6 text-center"
          >
            <AlertCircle
              aria-hidden="true"
              className="mx-auto h-7 w-7 text-rose-700"
            />
            <p className="mt-2 text-sm font-bold text-pine-dark">
              Gagal Memuat Daftar Pengguna
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filtered.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari nama atau alamat email pengguna..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: users.length },
              { value: "CUSTOMER", label: "Customer" },
              { value: "OWNER", label: "Owner" },
              { value: "ADMIN", label: "Admin" },
            ]}
            activeFilter={roleFilter}
            onFilterChange={setRoleFilter}
            toolbarActions={
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-teal-primary"
              >
                <FileSpreadsheet
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5 text-teal-primary"
                />
                <span>Ekspor Excel</span>
              </button>
            }
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
          >
            {paged.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada pengguna yang sesuai dengan filter saat ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Pengguna</th>
                      <th className="px-4 py-3 sm:px-5">Peran</th>
                      <th className="px-4 py-3 sm:px-5">Aktivitas</th>
                      <th className="px-4 py-3 sm:px-5">Bergabung</th>
                      <th className="px-4 py-3 sm:px-5">Status Akun</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((u) => {
                      const statusMeta = getUserStatusMeta(u.status);
                      return (
                        <tr
                          key={u.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-semibold text-pine-dark">
                              {u.profile?.fullName || "Belum isi nama"}
                            </p>
                            <p className="text-xs text-pine-muted">
                              {u.email}
                              {u.profile?.phoneNumber
                                ? ` · ${u.profile.phoneNumber}`
                                : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 sm:px-5">
                            <span className="inline-flex rounded-md border border-teal-primary/20 bg-teal-tint px-2 py-0.5 text-xs font-semibold text-teal-primary">
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            {u._count.villas} villa · {u._count.reservations}{" "}
                            reservasi
                          </td>
                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            {formatShortDate(u.createdAt)}
                          </td>
                          <td className="px-4 py-3.5 sm:px-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                              />
                              <span>{statusMeta.label}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right sm:px-5">
                            {u.role !== "ADMIN" && (
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                {u.status !== "ACTIVE" && (
                                  <button
                                    type="button"
                                    disabled={updateStatusMutation.isPending}
                                    onClick={() =>
                                      handleChangeStatus(u, "ACTIVE")
                                    }
                                    className="inline-flex h-8 items-center rounded-lg bg-teal-primary px-2.5 text-xs font-semibold text-white hover:bg-teal-hover disabled:opacity-50"
                                  >
                                    Aktifkan
                                  </button>
                                )}
                                {u.status === "ACTIVE" && (
                                  <button
                                    type="button"
                                    disabled={updateStatusMutation.isPending}
                                    onClick={() =>
                                      handleChangeStatus(u, "SUSPENDED")
                                    }
                                    className="inline-flex h-8 items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                                  >
                                    Tangguhkan
                                  </button>
                                )}
                                {u.status !== "BANNED" && (
                                  <button
                                    type="button"
                                    disabled={updateStatusMutation.isPending}
                                    onClick={() =>
                                      handleChangeStatus(u, "BANNED")
                                    }
                                    className="inline-flex h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                  >
                                    Blokir
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardTableCard>
        )}
      </main>
    </>
  );
}