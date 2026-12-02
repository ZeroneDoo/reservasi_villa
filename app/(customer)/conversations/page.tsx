import { Suspense } from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { ChatWorkspaceView } from "@/presentation/modules/chat/components/chat-workspace-view";

export const metadata: Metadata = {
  title: "Pesan & Negosiasi Harga | VillaStay",
  description:
    "Diskusikan ketersediaan jadwal menginap dan negosiasikan tarif khusus langsung dengan pemilik villa.",
};

interface CustomerConversationsPageProps {
  searchParams: Promise<{ id?: string; villaId?: string }>;
}

function ChatWorkspaceSkeleton() {
  return (
    <div className="pb-12" aria-busy="true" aria-label="Memuat ruang pesan">
      <div className="border-b border-border-soft bg-white py-7">
        <div className="app-container space-y-2.5">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-teal-mist" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-teal-mist/70" />
        </div>
      </div>
      <div className="app-container mt-6">
        <div className="h-[560px] animate-pulse rounded-2xl border border-border-soft bg-white" />
      </div>
    </div>
  );
}

async function ConversationsAuthorizedContent({
  searchParams,
}: CustomerConversationsPageProps) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (!user) {
    redirect("/login?callbackUrl=/conversations");
  }

  // Pastikan Owner selalu menggunakan tampilan Portal Owner Dashboard
  if (user.role === "OWNER") {
    const targetUrl = params.id
      ? `/owner/conversations?id=${encodeURIComponent(params.id)}`
      : "/owner/conversations";
    redirect(targetUrl);
  }

  if (user.role !== "CUSTOMER") {
    redirect("/villas");
  }

  return (
    <ChatWorkspaceView
      currentUserId={user.id}
      currentUserRole="CUSTOMER"
      variant="customer"
      basePath="/conversations"
    />
  );
}

export default function ConversationsPage(
  props: CustomerConversationsPageProps
) {
  return (
    <main className="min-h-screen bg-surface-page">
      <Suspense fallback={<ChatWorkspaceSkeleton />}>
        <ConversationsAuthorizedContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}