import { Suspense } from "react";
import { VillaDetailView } from "@/presentation/modules/villa/components/villa-detail-view";

function VillaDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Memuat detail villa...</span>
      <div className="h-5 w-48 animate-pulse rounded bg-teal-mist" />
      <div className="space-y-2">
        <div className="h-8 w-2/3 animate-pulse rounded bg-teal-mist" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-teal-mist" />
      </div>
      <div className="aspect-[16/9] max-h-[480px] w-full animate-pulse rounded-xl bg-teal-mist" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-72 animate-pulse rounded-xl bg-teal-mist lg:col-span-8" />
        <div className="h-72 animate-pulse rounded-xl bg-teal-mist lg:col-span-4" />
      </div>
    </div>
  );
}

async function VillaDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <VillaDetailView slug={slug} />;
}

export default function VillaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
        <Suspense fallback={<VillaDetailSkeleton />}>
          <VillaDetailContent params={params} />
        </Suspense>
    // <main className="min-h-screen bg-surface-page py-6 sm:py-8">
    // </main>
  );
}