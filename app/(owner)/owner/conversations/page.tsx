import { Suspense } from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { ChatWorkspaceView } from "@/presentation/modules/chat/components/chat-workspace-view";

export const metadata: Metadata = {
  title: "Pesan & Negosiasi Harga | Portal Owner VillaStay",
  description:
    "Diskusikan jadwal menginap dengan calon tamu dan terbitkan penawaran harga khusus.",
};

function OwnerChatSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7"
      aria-busy="true"
      aria-label="Memuat ruang pesan owner"
    >
      <div className="h-16 animate-pulse rounded-xl border border-border-soft bg-surface-page/70" />
      <div className="h-[560px] animate-pulse rounded-2xl border border-border-soft bg-surface-page/70" />
    </div>
  );
}

async function OwnerConversationsContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/owner/conversations");
  }

  if (user.role !== "OWNER") {
    redirect("/conversations");
  }

  return (
    <ChatWorkspaceView
      currentUserId={user.id}
      currentUserRole="OWNER"
      variant="owner"
      basePath="/owner/conversations"
    />
  );
}

export default function OwnerConversationsPage() {
  return (
    <Suspense fallback={<OwnerChatSkeleton />}>
      <OwnerConversationsContent />
    </Suspense>
  );
}