"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
	AlertCircle,
	ArrowRight,
	ArrowUpRight,
	Bath,
	BedDouble,
	Building2,
	CalendarCheck,
	CalendarRange,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Clock,
	FileText,
	ListChecks,
	MapPin,
	MessageCircleMore,
	Navigation,
	ShieldCheck,
	Star,
	UserCheck,
	Users,
} from "lucide-react";
import { useVillaDetail } from "../hooks/use-villa-detail";
import { useCreateSurvey } from "@/presentation/modules/survey/hooks/use-surveys";
import { formatRupiah } from "@/lib/utils/format";
import { useVillaReviews } from "../../review/hooks/use-reviews";
import { VillaReviewsSection } from "../../review/components/villa-reviews-section";

interface VillaDetailViewProps {
	slug: string;
}

function getOwnerInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "OW";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getTodayLocalIsoDate(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function OwnerAvatar({
	name,
	avatarUrl,
	sizeClass = "h-12 w-12 text-sm",
}: {
	name: string;
	avatarUrl: string | null;
	sizeClass?: string;
}) {
	const [hasError, setHasError] = useState(false);

	if (avatarUrl && !hasError) {
		return (
			<img
				key={avatarUrl}
				src={avatarUrl}
				alt={`Avatar ${name}`}
				width={48}
				height={48}
				onError={() => setHasError(true)}
				className={`${sizeClass} shrink-0 rounded-full border border-border-soft object-cover`}
			/>
		);
	}

	return (
		<div
			aria-hidden="true"
			className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-teal-primary/20 bg-teal-tint font-bold text-teal-hover`}
		>
			{getOwnerInitials(name)}
		</div>
	);
}

export function VillaDetailView({ slug }: VillaDetailViewProps) {
	const router = useRouter();
	const { data: session } = useSession();
	const { data: villa, isLoading, isError, error, refetch } = useVillaDetail(slug);
	const { data: reviewSummary, isLoading: isReviewsLoading } = useVillaReviews(slug);
	const createSurveyMutation = useCreateSurvey();

	const userRole = session?.user?.role;
	const isNonCustomerRole = userRole === "OWNER" || userRole === "ADMIN";

	const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
	const [activeTab, setActiveTab] = useState<"reservation" | "survey">("reservation");
	const [isOpeningChat, setIsOpeningChat] = useState(false);

	// State Form Survey
	const [surveyDate, setSurveyDate] = useState("");
	const [surveyNotes, setSurveyNotes] = useState("");
	const [surveyError, setSurveyError] = useState<string | null>(null);

	if (isLoading) {
		return (
			<div className="app-container py-8" aria-busy="true">
				<div className="h-6 w-48 animate-pulse rounded bg-teal-tint" />
				<div className="mt-4 h-[360px] animate-pulse rounded-2xl bg-white" />
				<div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
					<div className="h-80 animate-pulse rounded-2xl bg-white lg:col-span-8" />
					<div className="h-72 animate-pulse rounded-2xl bg-white lg:col-span-4" />
				</div>
			</div>
		);
	}

	if (isError || !villa) {
		return (
			<div className="app-container py-12">
				<div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
					<AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-red-700" />
					<h1 className="mt-3 text-xl font-bold text-pine-dark">
						Properti Tidak Ditemukan
					</h1>
					<p className="mt-2 text-sm text-pine-muted">
						{error instanceof Error
							? error.message
							: "Data villa tidak tersedia atau telah dihapus."}
					</p>
					<div className="mt-6 flex flex-wrap items-center justify-center gap-3">
						<button
							type="button"
							onClick={() => refetch()}
							className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
						>
							Coba Lagi
						</button>
						<Link
							href="/villas"
							className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-5 text-sm font-semibold text-pine-dark hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
						>
							Kembali ke Katalog
						</Link>
					</div>
				</div>
			</div>
		);
	}

	const photos = villa.photos;
	const activePhoto = photos[selectedPhotoIndex] ?? photos[0] ?? null;
	const checkoutHref = `/reservations/checkout?villaSlug=${encodeURIComponent(
		villa.slug
	)}`;
	const ownerName = villa.owner?.fullName ?? "Pemilik Terverifikasi";
	const ownerAvatar = villa.owner?.avatar ?? null;
	const todayMinDate = getTodayLocalIsoDate();

	// Konfigurasi Lokasi & Peta Google Maps
	const parsedLat =
		villa.latitude !== null && villa.latitude !== undefined
			? Number(villa.latitude)
			: null;
	const parsedLng =
		villa.longitude !== null && villa.longitude !== undefined
			? Number(villa.longitude)
			: null;

	const hasCoordinates =
		parsedLat !== null &&
		parsedLng !== null &&
		!Number.isNaN(parsedLat) &&
		!Number.isNaN(parsedLng);

	const trimmedAddress = villa.address?.trim() ?? "";
	const hasLocationInfo = hasCoordinates || trimmedAddress.length > 0;

	const locationQuery = hasCoordinates
		? `${parsedLat},${parsedLng}`
		: `${villa.name}, ${trimmedAddress}`;

	const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
		locationQuery
	)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

	const googleMapsDirectUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
		locationQuery
	)}`;

	function handlePrevPhoto() {
		if (photos.length <= 1) return;
		setSelectedPhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
	}

	function handleNextPhoto() {
		if (photos.length <= 1) return;
		setSelectedPhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
	}

	function handleGalleryKeyDown(event: React.KeyboardEvent<HTMLElement>) {
		if (photos.length <= 1) return;
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			handlePrevPhoto();
		} else if (event.key === "ArrowRight") {
			event.preventDefault();
			handleNextPhoto();
		}
	}

	function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
		if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
			event.preventDefault();
			setActiveTab((prev) => (prev === "reservation" ? "survey" : "reservation"));
		}
	}

	function handleProceedToCheckout() {
		if (!villa || isNonCustomerRole) return;
		if (!session?.user) {
			router.push(`/login?callbackUrl=${encodeURIComponent(checkoutHref)}`);
			return;
		}
		router.push(checkoutHref);
	}

	async function handleStartChat() {
		if (!villa || isNonCustomerRole) return;
		if (!session?.user) {
			router.push(`/login?callbackUrl=${encodeURIComponent(`/villas/${villa.slug}`)}`);
			return;
		}

		try {
			setIsOpeningChat(true);
			const response = await fetch("/api/conversations", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ villaId: villa.id }),
			});

			if (response.ok) {
				const result = await response.json();
				const conversationId = result?.data?.id;
				if (conversationId) {
					router.push(`/conversations/?id=${conversationId}`);
					return;
				}
			}
			router.push(`/conversations?villaId=${encodeURIComponent(villa.id)}`);
		} catch {
			router.push(`/conversations?villaId=${encodeURIComponent(villa.id)}`);
		} finally {
			setIsOpeningChat(false);
		}
	}

	async function handleSurveySubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!villa || isNonCustomerRole) return;

		if (!session?.user) {
			router.push(`/login?callbackUrl=${encodeURIComponent(`/villas/${villa.slug}`)}`);
			return;
		}

		setSurveyError(null);

		try {
			await createSurveyMutation.mutateAsync({
				villaId: villa.id,
				surveyDate,
				notes: surveyNotes.trim() || undefined,
			});

			router.push("/surveys");
		} catch (err) {
			setSurveyError(
				err instanceof Error
					? err.message
					: "Gagal mengajukan survey. Pastikan Anda sudah login sebagai Customer."
			);
		}
	}

	return (
		<div className="pb-12">
			{/* Header Band & Breadcrumb Navigasi */}
			<div className="border-b border-border-soft bg-teal-mist/50 py-3.5">
				<div className="app-container">
					<nav
						aria-label="Breadcrumb"
						className="flex flex-wrap items-center gap-2 text-xs font-medium text-pine-muted"
					>
						<Link
							href="/"
							className="inline-flex min-h-[36px] items-center rounded text-pine-muted hover:text-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
						>
							Beranda
						</Link>
						<span aria-hidden="true">/</span>
						<Link
							href="/villas"
							className="inline-flex min-h-[36px] items-center rounded text-teal-hover hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
						>
							Katalog Villa
						</Link>
						<span aria-hidden="true">/</span>
						<span aria-current="page" className="truncate font-semibold text-pine-dark">
							{villa.name}
						</span>
					</nav>
				</div>
			</div>

			<div className="app-container mt-6">
				{/* Galeri Foto Utama */}
				<section
					aria-label="Galeri foto properti"
					tabIndex={0}
					onKeyDown={handleGalleryKeyDown}
					className="space-y-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-primary"
				>
					<div className="relative overflow-hidden rounded-2xl border border-border-soft bg-teal-mist">
						{activePhoto ? (
							<img
								src={activePhoto.photoUrl}
								alt={`${villa.name} - Foto ${selectedPhotoIndex + 1}`}
								width={1200}
								height={520}
								fetchPriority="high"
								className="h-[280px] w-full object-cover sm:h-[420px] lg:h-[460px]"
							/>
						) : (
							<div className="flex h-[280px] w-full flex-col items-center justify-center gap-2 text-teal-primary sm:h-[420px]">
								<Building2 aria-hidden="true" className="h-12 w-12" />
								<span className="text-sm font-medium text-pine-muted">
									Foto properti belum tersedia
								</span>
							</div>
						)}

						{photos.length > 1 && (
							<>
								<button
									type="button"
									aria-label="Foto sebelumnya"
									onClick={handlePrevPhoto}
									className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-pine-dark/75 text-white transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
								>
									<ChevronLeft aria-hidden="true" className="h-5 w-5" />
								</button>
								<button
									type="button"
									aria-label="Foto berikutnya"
									onClick={handleNextPhoto}
									className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-pine-dark/75 text-white transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
								>
									<ChevronRight aria-hidden="true" className="h-5 w-5" />
								</button>
							</>
						)}
					</div>

					{photos.length > 1 && (
						<div className="flex gap-2.5 overflow-x-auto pb-1">
							{photos.map((photo, idx) => {
								const isActive = idx === selectedPhotoIndex;
								return (
									<button
										key={photo.id}
										type="button"
										aria-label={`Tampilkan foto ${idx + 1}`}
										aria-pressed={isActive}
										onClick={() => setSelectedPhotoIndex(idx)}
										className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
											isActive
												? "border-teal-primary ring-2 ring-teal-primary/30"
												: "border-transparent opacity-75 hover:opacity-100"
										}`}
									>
										<img
											src={photo.photoUrl}
											alt=""
											width={96}
											height={64}
											loading="lazy"
											className="h-full w-full object-cover"
										/>
									</button>
								);
							})}
						</div>
					)}
				</section>

				{/* Grid Konten 2 Kolom */}
				<div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
					{/* Kolom Kiri: Tajuk, Rating, Deskripsi, Info Pemilik, Spesifikasi, Fasilitas, Ketentuan, Lokasi & Ulasan */}
					<div className="space-y-6 lg:col-span-8">
						<section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
							<div className="flex flex-wrap items-center gap-2">
								<span className="inline-flex items-center gap-1 rounded-md bg-teal-tint px-2.5 py-1 text-xs font-semibold text-teal-hover">
									<ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
									<span>Pemilik Terverifikasi</span>
								</span>
								<span className="inline-flex items-center gap-1 rounded-md bg-teal-mist px-2.5 py-1 text-xs font-medium text-teal-hover">
									Gratis pembatalan hingga H-{villa.cancellationDeadlineDays}
								</span>
								<a
									href="#ulasan-tamu"
									className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
								>
									<Star
										aria-hidden="true"
										className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
									/>
									{isReviewsLoading ? (
										<span>Memuat ulasan...</span>
									) : reviewSummary &&
									  reviewSummary.reviewCount > 0 &&
									  reviewSummary.averageRating ? (
										<>
											<span>{reviewSummary.averageRating.toFixed(1)} / 5.0</span>
											<span className="font-medium text-amber-800">
												({reviewSummary.reviewCount} ulasan)
											</span>
										</>
									) : (
										<span>Belum ada ulasan</span>
									)}
								</a>
							</div>

							<h1 className="mt-3 text-2xl font-bold text-pine-dark sm:text-3xl">
								{villa.name}
							</h1>

							<p className="mt-1.5 flex items-center gap-1.5 text-sm text-pine-muted">
								<MapPin
									aria-hidden="true"
									className="h-4 w-4 shrink-0 text-teal-primary"
								/>
								<span>{villa.address}</span>
							</p>

							<div className="mt-5 border-t border-border-soft pt-5">
								<h2 className="flex items-center gap-2 text-base font-bold text-pine-dark">
									<FileText aria-hidden="true" className="h-4 w-4 text-teal-primary" />
									<span>Deskripsi Properti</span>
								</h2>
								<p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-pine-muted">
									{villa.description}
								</p>
							</div>
						</section>

						{/* Kartu Informasi Pemilik Villa (Owner) */}
						<section
							aria-label="Informasi pemilik villa"
							className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]"
						>
							<h2 className="flex items-center gap-2 text-base font-bold text-pine-dark">
								<UserCheck aria-hidden="true" className="h-4 w-4 text-teal-primary" />
								<span>Pemilik Villa</span>
							</h2>

							<div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-border-soft bg-teal-mist/40 p-4 sm:flex-row sm:items-center">
								<div className="flex items-center gap-3.5">
									<OwnerAvatar
										name={ownerName}
										avatarUrl={ownerAvatar}
										sizeClass="h-12 w-12 text-sm"
									/>
									<div className="min-w-0">
										<p className="truncate text-base font-bold text-pine-dark">
											{ownerName}
										</p>
										<p className="mt-0.5 text-xs text-pine-muted">
											Pengelola langsung properti tanpa perantara · Tersedia untuk koordinasi survey dan pertanyaan menginap
										</p>
									</div>
								</div>

								{!isNonCustomerRole && (
									<button
										type="button"
										onClick={handleStartChat}
										disabled={isOpeningChat}
										className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-teal-primary/30 bg-white px-4 text-xs font-semibold text-teal-hover transition-colors hover:bg-teal-tint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
									>
										<MessageCircleMore
											aria-hidden="true"
											className="h-4 w-4 text-teal-primary"
										/>
										<span>{isOpeningChat ? "Membuka Chat..." : "Chat Pemilik"}</span>
									</button>
								)}
							</div>
						</section>

						{/* Kartu Spesifikasi Properti */}
						<section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
							<h2 className="flex items-center gap-2 text-base font-bold text-pine-dark">
								<Building2 aria-hidden="true" className="h-4 w-4 text-teal-primary" />
								<span>Spesifikasi Properti</span>
							</h2>

							<dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
								<div className="rounded-lg border border-border-soft bg-teal-mist/40 p-3.5">
									<dt className="flex items-center gap-1.5 text-xs font-medium text-pine-muted">
										<Users aria-hidden="true" className="h-4 w-4 text-teal-primary" />
										<span>Kapasitas Tamu</span>
									</dt>
									<dd className="mt-1 text-base font-bold text-pine-dark">
										Maks. {villa.guestCapacity} Orang
									</dd>
								</div>

								<div className="rounded-lg border border-border-soft bg-teal-mist/40 p-3.5">
									<dt className="flex items-center gap-1.5 text-xs font-medium text-pine-muted">
										<BedDouble
											aria-hidden="true"
											className="h-4 w-4 text-teal-primary"
										/>
										<span>Kamar Tidur</span>
									</dt>
									<dd className="mt-1 text-base font-bold text-pine-dark">
										{villa.bedroomCount} Kamar Tidur
									</dd>
								</div>

								<div className="rounded-lg border border-border-soft bg-teal-mist/40 p-3.5">
									<dt className="flex items-center gap-1.5 text-xs font-medium text-pine-muted">
										<Bath aria-hidden="true" className="h-4 w-4 text-teal-primary" />
										<span>Kamar Mandi</span>
									</dt>
									<dd className="mt-1 text-base font-bold text-pine-dark">
										{villa.bathroomCount} Kamar Mandi
									</dd>
								</div>
							</dl>
						</section>

						{/* Kartu Fasilitas */}
						{villa.facilities.length > 0 && (
							<section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
								<h2 className="flex items-center gap-2 text-base font-bold text-pine-dark">
									<ListChecks
										aria-hidden="true"
										className="h-4 w-4 text-teal-primary"
									/>
									<span>Fasilitas Tersedia</span>
								</h2>
								<ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
									{villa.facilities.map((facility) => (
										<li
											key={facility.facilityId}
											className="flex items-center gap-2 rounded-lg border border-border-soft bg-surface-page px-3.5 py-2.5 text-sm font-medium text-pine-dark"
										>
											<CheckCircle2
												aria-hidden="true"
												className="h-4 w-4 shrink-0 text-teal-primary"
											/>
											<span>{facility.name}</span>
										</li>
									))}
								</ul>
							</section>
						)}

						{/* Kartu Ketentuan Menginap */}
						<section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
							<h2 className="flex items-center gap-2 text-base font-bold text-pine-dark">
								<Clock aria-hidden="true" className="h-4 w-4 text-teal-primary" />
								<span>Ketentuan Waktu &amp; Pembatalan</span>
							</h2>
							<dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
								<div className="rounded-lg border border-border-soft bg-surface-page p-3.5">
									<dt className="text-xs text-pine-muted">Jam Check-in</dt>
									<dd className="mt-1 text-sm font-bold text-pine-dark">
										{villa.checkInTime || "14:00"} WIB
									</dd>
								</div>
								<div className="rounded-lg border border-border-soft bg-surface-page p-3.5">
									<dt className="text-xs text-pine-muted">Jam Check-out</dt>
									<dd className="mt-1 text-sm font-bold text-pine-dark">
										{villa.checkOutTime || "12:00"} WIB
									</dd>
								</div>
								<div className="rounded-lg border border-border-soft bg-surface-page p-3.5">
									<dt className="text-xs text-pine-muted">Batas Pembatalan Gratis</dt>
									<dd className="mt-1 text-sm font-bold text-teal-hover">
										H-{villa.cancellationDeadlineDays} sebelum check-in
									</dd>
								</div>
							</dl>
						</section>

						{/* Kartu Lokasi Properti & Peta Google Maps */}
						{hasLocationInfo && (
							<section
								aria-labelledby="lokasi-properti-heading"
								className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]"
							>
								<div className="flex flex-wrap items-start justify-between gap-3">
									<div>
										<h2
											id="lokasi-properti-heading"
											className="flex items-center gap-2 text-base font-bold text-pine-dark"
										>
											<MapPin
												aria-hidden="true"
												className="h-4 w-4 text-teal-primary"
											/>
											<span>Lokasi Properti</span>
										</h2>
										{trimmedAddress && (
											<p className="mt-1.5 text-sm text-pine-muted">
												{trimmedAddress}
											</p>
										)}
										{hasCoordinates && (
											<p className="mt-1 text-xs text-pine-muted">
												Koordinat: {parsedLat}, {parsedLng}
											</p>
										)}
									</div>

									<a
										href={googleMapsDirectUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-teal-primary bg-teal-tint px-4 text-xs font-bold text-teal-hover transition-colors hover:bg-teal-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
									>
										<Navigation aria-hidden="true" className="h-4 w-4" />
										<span>Buka di Google Maps</span>
									</a>
								</div>

								<div className="mt-4 overflow-hidden rounded-xl border border-border-soft bg-surface-page">
									<iframe
										title={`Peta lokasi ${villa.name}`}
										src={googleMapsEmbedUrl}
										width={800}
										height={320}
										loading="lazy"
										referrerPolicy="no-referrer-when-downgrade"
										className="h-72 w-full border-0 sm:h-80"
									/>
								</div>
							</section>
						)}

						{/* Seksi Ulasan Tamu Terverifikasi */}
						<VillaReviewsSection villaSlug={villa.slug} />
					</div>

					{/* Kolom Kanan: Panel Reservasi & Ajukan Survey */}
					<aside
						aria-label="Panel reservasi dan survey"
						className="lg:col-span-4"
					>
						<div className="sticky top-24 rounded-2xl border border-white/90 bg-white p-6 ring-1 ring-border-soft/80 shadow-[0_12px_36px_rgba(19,42,46,0.08)]">
							<div className="border-b border-border-soft pb-4">
								<p className="text-xs font-medium text-pine-muted">
									Tarif Sewa Publik
								</p>
								<p className="mt-1 text-2xl font-bold text-terracotta-accent">
									{formatRupiah(villa.pricePerNight)}
									<span className="text-xs font-normal text-pine-muted">
										{" "}
										/ malam
									</span>
								</p>
							</div>

							{isNonCustomerRole ? (
								<>
									<div className="mt-5 flex items-center gap-2.5">
										<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal-hover">
											<ShieldCheck aria-hidden="true" className="h-5 w-5" />
										</span>
										<div>
											<span className="rounded-full bg-teal-tint px-2.5 py-0.5 text-[11px] font-bold text-teal-hover">
												{userRole === "ADMIN"
													? "Mode Pratinjau Admin"
													: "Mode Pratinjau Owner"}
											</span>
											<h2 className="mt-1 text-sm font-bold text-pine-dark">
												Tampilan Halaman Publik
											</h2>
										</div>
									</div>

									<p className="mt-3 text-xs leading-relaxed text-pine-muted">
										Anda sedang masuk sebagai{" "}
										<strong className="text-pine-dark">
											{userRole === "ADMIN" ? "Administrator" : "Pemilik Villa"}
										</strong>
										. Fitur pemesanan menginap dan pengajuan survey hanya tersedia untuk akun{" "}
										<strong className="text-pine-dark">Customer</strong>.
									</p>

									<div className="mt-5 space-y-2.5">
										<Link
											href={userRole === "ADMIN" ? "/admin/villas" : "/owner/villas"}
											className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
										>
											<span>
												{userRole === "ADMIN"
													? "Kelola Moderasi Villa"
													: "Kelola Villa Saya"}
											</span>
											<ArrowUpRight aria-hidden="true" className="h-4 w-4" />
										</Link>

										<Link
											href={userRole === "ADMIN" ? "/admin" : "/owner"}
											className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark transition-colors hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
										>
											{userRole === "ADMIN"
												? "Kembali ke Panel Admin"
												: "Kembali ke Portal Owner"}
										</Link>
									</div>
								</>
							) : (
								<>
									{/* Tab Switcher: Reservasi vs Ajukan Survey */}
									<div
										role="tablist"
										aria-label="Pilih jenis pengajuan"
										onKeyDown={handleTabKeyDown}
										className="mt-4 grid grid-cols-2 rounded-xl bg-teal-mist p-1"
									>
										<button
											id="tab-reservation"
											type="button"
											role="tab"
											aria-selected={activeTab === "reservation"}
											aria-controls="panel-reservation"
											onClick={() => setActiveTab("reservation")}
											className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
												activeTab === "reservation"
													? "bg-white text-teal-hover shadow-xs"
													: "text-pine-muted hover:text-pine-dark"
											}`}
										>
											<CalendarRange aria-hidden="true" className="h-4 w-4" />
											<span>Reservasi</span>
										</button>

										<button
											id="tab-survey"
											type="button"
											role="tab"
											aria-selected={activeTab === "survey"}
											aria-controls="panel-survey"
											onClick={() => setActiveTab("survey")}
											className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
												activeTab === "survey"
													? "bg-white text-teal-hover shadow-xs"
													: "text-pine-muted hover:text-pine-dark"
											}`}
										>
											<CalendarCheck aria-hidden="true" className="h-4 w-4" />
											<span>Ajukan Survey</span>
										</button>
									</div>

									{/* Tab 1: Reservasi */}
									{activeTab === "reservation" && (
										<div
											id="panel-reservation"
											role="tabpanel"
											aria-labelledby="tab-reservation"
											className="mt-5 space-y-4"
										>
											<div className="rounded-xl border border-border-soft bg-teal-mist/55 p-4 text-xs leading-relaxed text-pine-muted">
												Pemilihan tanggal check-in, tanggal check-out, jumlah tamu, kode voucher, dan metode pembayaran dilakukan langsung di halaman checkout.
											</div>

											<button
												type="button"
												onClick={handleProceedToCheckout}
												className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
											>
												<span>Lanjut ke Checkout</span>
												<ArrowRight aria-hidden="true" className="h-4 w-4" />
											</button>
										</div>
									)}

									{/* Tab 2: Ajukan Survey */}
									{activeTab === "survey" && (
										<form
											id="panel-survey"
											role="tabpanel"
											aria-labelledby="tab-survey"
											onSubmit={handleSurveySubmit}
											className="mt-5 space-y-4"
										>
											<div>
												<label
													htmlFor="survey-date"
													className="mb-1 block text-xs font-semibold text-pine-dark"
												>
													Tanggal Kunjungan Survey
												</label>
												<input
													id="survey-date"
													type="date"
													required
													min={todayMinDate}
													value={surveyDate}
													onChange={(e) => setSurveyDate(e.target.value)}
													className="min-h-[44px] w-full rounded-lg border border-border-soft bg-surface-page px-3 text-sm text-pine-dark focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
												/>
											</div>

											<div className="rounded-lg border border-border-soft bg-teal-mist/50 p-3.5">
												<p className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark">
													<Clock
														aria-hidden="true"
														className="h-4 w-4 text-teal-primary"
													/>
													<span>Jam Operasional Villa</span>
												</p>
												<dl className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
													<div className="rounded-md bg-white px-3 py-2 ring-1 ring-border-soft">
														<dt className="text-pine-muted">Jam Check-in</dt>
														<dd className="mt-0.5 text-sm font-bold text-pine-dark">
															{villa.checkInTime || "14:00"} WIB
														</dd>
													</div>
													<div className="rounded-md bg-white px-3 py-2 ring-1 ring-border-soft">
														<dt className="text-pine-muted">Jam Check-out</dt>
														<dd className="mt-0.5 text-sm font-bold text-pine-dark">
															{villa.checkOutTime || "12:00"} WIB
														</dd>
													</div>
												</dl>
											</div>

											<div>
												<label
													htmlFor="survey-notes"
													className="mb-1 block text-xs font-semibold text-pine-dark"
												>
													Catatan untuk Pemilik (Opsional)
												</label>
												<textarea
													id="survey-notes"
													rows={3}
													maxLength={500}
													placeholder="Contoh: Ingin melihat area kolam renang dan akses parkir mobil."
													value={surveyNotes}
													onChange={(e) => setSurveyNotes(e.target.value)}
													className="w-full rounded-lg border border-border-soft bg-surface-page p-3 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
												/>
											</div>

											{surveyError && (
												<p
													role="alert"
													className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
												>
													{surveyError}
												</p>
											)}

											<button
												type="submit"
												disabled={createSurveyMutation.isPending}
												className="min-h-[46px] w-full cursor-pointer rounded-xl bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
											>
												{createSurveyMutation.isPending
													? "Mengirim Pengajuan..."
													: "Ajukan Jadwal Survey"}
											</button>
										</form>
									)}
								</>
							)}
						</div>
					</aside>
				</div>
			</div>
		</div>
	);
}