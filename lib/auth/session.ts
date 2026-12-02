import { getServerSession, getServerSession as nextAuthGetServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";

export type SessionUser = {
  id: string;
  email: string;
  role: "ADMIN" | "OWNER" | "CUSTOMER";
};

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
}

export async function requireAuth(allowedRoles?: SessionUser["role"][]): Promise<SessionUser> {
  const session = await nextAuthGetServerSession(authOptions);

  if (!session?.user?.id) {
    throw new AppError("Silakan login terlebih dahulu.", 401, "UNAUTHORIZED");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, role: true, status: true },
  });

  if (!user) {
    throw new AppError(
      "Sesi tidak valid. Silakan masuk terlebih dahulu.",
      401,
      "UNAUTHORIZED"
    );
  }

  if (user.status !== "ACTIVE") {
    throw new AppError(
      `Akun Anda sedang berstatus ${user.status}. Hubungi Admin untuk informasi lebih lanjut.`,
      403,
      "ACCOUNT_RESTRICTED"
    );
  }

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    throw new AppError(
      "Anda tidak memiliki akses ke sumber daya ini.",
      403,
      "FORBIDDEN"
    );
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
  };
}