"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
	AlertCircle,
	ArrowLeft,
	ArrowUpRight,
	MessageCircleMore,
	Search,
	Send,
	Tag,
} from "lucide-react";
import { GeometricCornerAccent } from "@/presentation/components/geometric-corner-accent";
import { DashboardPageHeader } from "@/presentation/modules/dashboard/components/dashboard-shell";
import {
	useConversationMessages,
	useConversations,
	useConversationsStream,
	useConversationStream,
	useCreatePriceOffer,
	useRespondPriceOffer,
	useSendMessage,
	useStartConversation,
} from "../hooks/use-chat";
import { CreateOfferPanel } from "./create-offer-panel";
import { PriceOfferBubble } from "./price-offer-bubble";

interface ChatWorkspaceViewProps {
	currentUserId: string;
	currentUserRole: "CUSTOMER" | "OWNER";
	variant?: "customer" | "owner";
	basePath?: string;
}

const FALLBACK_VILLA_IMAGE =
	"https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80";

function formatRupiah(amount: number) {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0,
	}).format(amount);
}

function formatMessageTime(dateInput: string | Date) {
	return new Date(dateInput).toLocaleTimeString("id-ID", {
		hour: "2-digit",
		minute: "2-digit",
	});
}

export function ChatWorkspaceView({
	currentUserId,
	currentUserRole,
	variant = "customer",
	basePath = "/conversations",
}: ChatWorkspaceViewProps) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const queryClient = useQueryClient();

	const isOwnerLayout = variant === "owner";
	const requestedConversationId = searchParams.get("id");
	const requestedVillaId = searchParams.get("villaId");

	const {
		data: conversations,
		isLoading: isLoadingConversations,
		isFetching: isFetchingConversations,
		isError: isConversationsError,
		error: conversationsError,
		refetch: refetchConversations,
	} = useConversations();

	const startConversationMutation = useStartConversation();
	const startedVillaRef = useRef<string | null>(null);

	const [selectedId, setSelectedId] = useState<string | null>(
		requestedConversationId
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [draftText, setDraftText] = useState("");
	const [isOfferFormOpen, setIsOfferFormOpen] = useState(false);

	// Buka atau buat ruang percakapan otomatis jika datang dari kartu/detail villa (?villaId=...)
	useEffect(() => {
		if (
			currentUserRole === "CUSTOMER" &&
			requestedVillaId &&
			startedVillaRef.current !== requestedVillaId
		) {
			startedVillaRef.current = requestedVillaId;
			startConversationMutation.mutate(requestedVillaId, {
				onSuccess: (conv) => {
					setSelectedId(conv.id);
					router.replace(`${basePath}?id=${conv.id}`);
				},
			});
		}
	}, [
		basePath,
		currentUserRole,
		requestedVillaId,
		router,
		startConversationMutation,
	]);

	useEffect(() => {
		if (requestedConversationId) {
			setSelectedId(requestedConversationId);
		}
	}, [requestedConversationId]);

	const activeConversation = useMemo(() => {
		if (!conversations || conversations.length === 0) return null;
		if (selectedId) {
			return conversations.find((c) => c.id === selectedId) ?? null;
		}
		return null;
	}, [conversations, selectedId]);

	const filteredConversations = useMemo(() => {
		if (!conversations) return [];
		const q = searchQuery.trim().toLowerCase();
		if (!q) return conversations;

		return conversations.filter((conv) => {
			const villaName = conv.villa?.name.toLowerCase() ?? "";
			const partnerName =
				currentUserRole === "CUSTOMER"
					? conv.owner?.fullName.toLowerCase() ?? ""
					: conv.customer?.fullName.toLowerCase() ?? "";
			return villaName.includes(q) || partnerName.includes(q);
		});
	}, [conversations, searchQuery, currentUserRole]);

	const activeId = activeConversation?.id ?? "";
	const {
		data: messages,
		isLoading: isLoadingMessages,
		isError: isMessagesError,
		error: messagesError,
		refetch: refetchMessages,
	} = useConversationMessages(activeId || null);

	// Langganan SSE real-time untuk ruang percakapan aktif
	useConversationStream(activeId || null);
	useConversationsStream(true);

	const sendMessageMutation = useSendMessage(activeId, currentUserId);
	const createOfferMutation = useCreatePriceOffer(activeId);
	const respondOfferMutation = useRespondPriceOffer(activeId);

	const messagesContainerRef = useRef<HTMLDivElement | null>(null);
	const prevMessagesCountRef = useRef<number>(0);
	const prevConversationIdRef = useRef<string>("");

	// Gulir hanya area pesan internal (bukan seluruh window halaman) saat pindah chat atau ada pesan baru
	useEffect(() => {
		const container = messagesContainerRef.current;
		if (!container || !activeId || !messages) return;

		const isConversationChanged = prevConversationIdRef.current !== activeId;
		const isNewMessageAdded = messages.length > prevMessagesCountRef.current;

		if (isConversationChanged || isNewMessageAdded) {
			container.scrollTo({
				top: container.scrollHeight,
				behavior: isConversationChanged ? "auto" : "smooth",
			});
			queryClient.invalidateQueries({ queryKey: ["conversations"] });
		}

		prevConversationIdRef.current = activeId;
		prevMessagesCountRef.current = messages.length;
	}, [activeId, messages, queryClient]);

	function handleSelectConversation(id: string) {
		setSelectedId(id);
		setIsOfferFormOpen(false);
		router.replace(`${basePath}?id=${id}`);
	}

	function handleSendMessage(e: FormEvent) {
		e.preventDefault();
		if (!activeId || !draftText.trim() || sendMessageMutation.isPending) return;

		const textToSend = draftText.trim();
		setDraftText("");
		sendMessageMutation.mutate(textToSend);
	}

	const workspaceContent = (
		<>
			{isConversationsError && (
				<div
					role="alert"
					className="rounded-xl border border-rose-200 bg-white p-8 text-center"
				>
					<AlertCircle
						aria-hidden="true"
						className="mx-auto h-9 w-9 text-rose-700"
					/>
					<h2 className="mt-3 text-base font-bold text-pine-dark">
						Gagal Memuat Daftar Percakapan
					</h2>
					<p className="mt-1 text-xs text-pine-muted sm:text-sm">
						{conversationsError instanceof Error
							? conversationsError.message
							: "Terjadi kendala saat mengambil ruang pesan."}
					</p>
					<button
						type="button"
						onClick={() => refetchConversations()}
						className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
					>
						Coba Lagi
					</button>
				</div>
			)}

			{!isConversationsError && (
				<div
					className={`grid grid-cols-1 overflow-hidden border border-border-soft bg-white lg:grid-cols-12 ${isOwnerLayout
							? "min-h-[540px] rounded-xl lg:h-[calc(100vh-195px)]"
							: "h-[calc(100dvh-13rem)] min-h-[520px] max-h-[720px] rounded-2xl shadow-[0_1px_3px_rgba(19,42,46,0.05)]"
						}`}
				>
					{/* Kolom Kiri: Daftar Percakapan */}
					<aside
						aria-label="Daftar percakapan"
						className={`min-h-0 border-b border-border-soft lg:col-span-4 lg:border-r lg:border-b-0 ${activeConversation
								? "hidden lg:flex lg:flex-col"
								: "flex flex-col"
							}`}
					>
						<div className="border-b border-border-soft p-3.5">
							<label htmlFor="conversation-search" className="sr-only">
								Cari nama villa atau lawan bicara
							</label>
							<div className="relative">
								<Search
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
								/>
								<input
									id="conversation-search"
									type="search"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="Cari villa atau kontak..."
									className="min-h-[44px] w-full rounded-xl border border-border-soft bg-surface-page/80 pr-3 pl-9 text-sm text-pine-dark placeholder:text-pine-muted focus:border-teal-primary focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-primary"
								/>
							</div>
						</div>

						<div className="min-h-0 flex-1 divide-y divide-border-soft overflow-y-auto">
							{isLoadingConversations && (
								<div
									className="space-y-3 p-4"
									aria-busy="true"
									aria-label="Memuat percakapan"
								>
									{[1, 2, 3].map((n) => (
										<div
											key={n}
											className="h-16 animate-pulse rounded-xl bg-teal-mist"
										/>
									))}
								</div>
							)}

							{!isLoadingConversations && filteredConversations.length === 0 && (
								<div className="p-8 text-center">
									<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-tint text-teal-primary ring-1 ring-teal-primary/20">
										<MessageCircleMore
											aria-hidden="true"
											className="h-6 w-6"
										/>
									</div>
									<h2 className="mt-3.5 text-sm font-bold text-pine-dark">
										Belum Ada Percakapan
									</h2>
									<p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-pine-muted">
										{currentUserRole === "CUSTOMER"
											? "Klik ikon pesan pada kartu villa atau halaman detail untuk memulai obrolan dan negosiasi harga."
											: "Percakapan akan muncul saat calon tamu menghubungi properti villa Anda."}
									</p>
									{currentUserRole === "CUSTOMER" && (
										<Link
											href="/villas"
											className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white shadow-[0_2px_6px_rgba(15,118,110,0.22)] hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
										>
											<span>Jelajahi Katalog Villa</span>
											<ArrowUpRight aria-hidden="true" className="h-4 w-4" />
										</Link>
									)}
								</div>
							)}

							{!isLoadingConversations &&
								filteredConversations.map((conv) => {
									const isSelected = conv.id === activeConversation?.id;
									const partnerName =
										currentUserRole === "CUSTOMER"
											? conv.owner?.fullName || "Pengelola Villa"
											: conv.customer?.fullName || "Calon Tamu";
									const villaName = conv.villa?.name || "Villa VillaStay";
									const villaThumb =
										conv.villa?.imageUrl || FALLBACK_VILLA_IMAGE;
									const unread = conv.unreadCount ?? 0;

									return (
										<button
											key={conv.id}
											type="button"
											onClick={() => handleSelectConversation(conv.id)}
											className={`flex min-h-[74px] w-full items-start gap-3 p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-primary ${isSelected
													? "bg-teal-tint/85"
													: "bg-white hover:bg-surface-page/80"
												}`}
										>
											<img
												src={villaThumb}
												alt={villaName}
												width={46}
												height={46}
												className="h-11 w-11 shrink-0 rounded-xl border border-border-soft object-cover"
											/>

											<div className="min-w-0 flex-1">
												<div className="flex items-center justify-between gap-2">
													<p className="truncate text-[13px] font-bold text-pine-dark">
														{partnerName}
													</p>
													{conv.lastMessage && (
														<span className="shrink-0 text-[11px] text-pine-muted tabular-nums">
															{formatMessageTime(conv.lastMessage.createdAt)}
														</span>
													)}
												</div>

												<p className="truncate text-xs font-semibold text-teal-primary">
													{villaName}
												</p>

												<div className="mt-0.5 flex items-center justify-between gap-2">
													<p className="truncate text-xs text-pine-muted">
														{conv.lastMessage?.content ||
															"Mulai diskusi harga dan jadwal"}
													</p>
													{unread > 0 && (
														<span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-terracotta-accent px-1.5 text-[10px] font-bold text-white tabular-nums">
															{unread}
														</span>
													)}
												</div>
											</div>
										</button>
									);
								})}
						</div>
					</aside>

					{/* Kolom Kanan: Ruang Chat & Negosiasi Aktif */}
					<section
						aria-label="Ruang percakapan aktif"
						className={`min-h-0 flex-col lg:col-span-8 ${activeConversation ? "flex" : "hidden lg:flex"
							}`}
					>
						{!activeConversation ? (
							<div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-10 text-center">
								{!isOwnerLayout && <GeometricCornerAccent variant="card" />}
								<div className="relative z-10 flex flex-col items-center">
									<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-tint text-teal-primary ring-1 ring-teal-primary/20">
										<MessageCircleMore
											aria-hidden="true"
											className="h-6 w-6"
										/>
									</div>
									<h2 className="mt-3.5 text-base font-bold text-pine-dark">
										Pilih Ruang Percakapan
									</h2>
									<p className="mt-1 max-w-md text-xs leading-relaxed text-pine-muted sm:text-sm">
										Pilih salah satu percakapan di sebelah kiri untuk membaca
										riwayat pesan atau mengirim penawaran harga khusus.
									</p>
								</div>
							</div>
						) : (
							<>
								{/* Header Ruang Chat */}
								<header className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-border-soft bg-white px-4 py-3">
									{!isOwnerLayout && <GeometricCornerAccent variant="card" />}

									<div className="relative z-10 flex items-center gap-3">
										<button
											type="button"
											onClick={() => setSelectedId(null)}
											aria-label="Kembali ke daftar percakapan"
											className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border-soft text-pine-dark hover:bg-surface-page lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
										>
											<ArrowLeft aria-hidden="true" className="h-4 w-4" />
										</button>

										{activeConversation.villa && (
											<img
												src={
													activeConversation.villa.imageUrl ||
													FALLBACK_VILLA_IMAGE
												}
												alt={activeConversation.villa.name}
												width={42}
												height={42}
												className="hidden h-10 w-10 shrink-0 rounded-xl border border-border-soft object-cover sm:block"
											/>
										)}

										<div>
											<p className="text-sm font-bold text-pine-dark">
												{currentUserRole === "CUSTOMER"
													? activeConversation.owner?.fullName ||
													"Pengelola Villa"
													: activeConversation.customer?.fullName ||
													"Calon Tamu"}
											</p>
											{activeConversation.villa && (
												<Link
													href={`/villas/${activeConversation.villa.slug}`}
													className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:underline"
												>
													<span>
														{activeConversation.villa.name} (Tarif reguler{" "}
														{formatRupiah(
															activeConversation.villa.pricePerNight
														)}
														/malam)
													</span>
													<ArrowUpRight
														aria-hidden="true"
														className="h-3.5 w-3.5"
													/>
												</Link>
											)}
										</div>
									</div>

									{currentUserRole === "OWNER" && (
										<button
											type="button"
											onClick={() => setIsOfferFormOpen((prev) => !prev)}
											className="relative z-10 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-terracotta-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-terracotta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
										>
											<Tag aria-hidden="true" className="h-4 w-4" />
											<span>Buat Penawaran Harga</span>
										</button>
									)}
								</header>

								{/* Area Pesan yang Bergulir Secara Internal */}
								<div
									ref={messagesContainerRef}
									className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-surface-page/55 p-4 sm:p-5"
								>
									{isLoadingMessages && (
										<div
											className="space-y-3"
											aria-busy="true"
											aria-label="Memuat pesan"
										>
											{[1, 2, 3].map((n) => (
												<div
													key={n}
													className="h-14 w-2/3 animate-pulse rounded-xl bg-white"
												/>
											))}
										</div>
									)}

									{isMessagesError && (
										<div
											role="alert"
											className="rounded-xl border border-rose-200 bg-white p-5 text-center"
										>
											<p className="text-sm font-semibold text-rose-800">
												{messagesError instanceof Error
													? messagesError.message
													: "Gagal memuat pesan."}
											</p>
											<button
												type="button"
												onClick={() => refetchMessages()}
												className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
											>
												Muat Ulang Pesan
											</button>
										</div>
									)}

									{!isLoadingMessages &&
										!isMessagesError &&
										messages?.length === 0 && (
											<div className="rounded-xl border border-border-soft bg-white p-6 text-center">
												<p className="text-sm font-semibold text-pine-dark">
													Belum ada pesan di ruang ini
												</p>
												<p className="mt-1 text-xs text-pine-muted">
													Kirim pesan pembuka untuk mendiskusikan jadwal atau
													penawaran harga khusus.
												</p>
											</div>
										)}

									{!isLoadingMessages &&
										!isMessagesError &&
										messages?.map((msg) => {
											if (msg.messageType === "SYSTEM_NOTIFICATION") {
												return (
													<div key={msg.id} className="flex justify-center">
														<span className="rounded-full border border-border-soft bg-white px-3.5 py-1 text-xs font-medium text-pine-muted">
															{msg.content}
														</span>
													</div>
												);
											}

											const isMine = msg.senderId === currentUserId;

											if (msg.messageType === "PRICE_OFFER" && msg.priceOffer) {
												return (
													<div
														key={msg.id}
														className={`flex flex-col ${isMine ? "items-end" : "items-start"
															}`}
													>
														<PriceOfferBubble
															offer={msg.priceOffer}
															standardPrice={
																activeConversation.villa?.pricePerNight ?? 0
															}
															villaSlug={activeConversation.villa?.slug ?? ""}
															isCustomer={currentUserRole === "CUSTOMER"}
															isResponding={respondOfferMutation.isPending}
															onRespond={(offerId, decision) =>
																respondOfferMutation.mutate({
																	offerId,
																	decision,
																})
															}
														/>
														<span className="mt-1 text-[11px] text-pine-muted">
															{formatMessageTime(msg.createdAt)}
														</span>
													</div>
												);
											}

											return (
												<div
													key={msg.id}
													className={`flex flex-col ${isMine ? "items-end" : "items-start"
														}`}
												>
													<div
														className={`max-w-md rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isMine
																? "rounded-br-sm bg-teal-primary text-white"
																: "rounded-bl-sm border border-border-soft bg-white text-pine-dark"
															}`}
													>
														<p className="whitespace-pre-wrap break-words">
															{msg.content}
														</p>
													</div>
													<span className="mt-1 text-[11px] text-pine-muted">
														{formatMessageTime(msg.createdAt)}
													</span>
												</div>
											);
										})}
								</div>

								{/* Panel Pembuatan Penawaran Owner */}
								{currentUserRole === "OWNER" && isOfferFormOpen && (
									<CreateOfferPanel
										standardPrice={
											activeConversation.villa?.pricePerNight ?? 0
										}
										isSubmitting={createOfferMutation.isPending}
										errorMessage={
											createOfferMutation.error instanceof Error
												? createOfferMutation.error.message
												: null
										}
										onClose={() => setIsOfferFormOpen(false)}
										onSubmit={(payload) =>
											createOfferMutation.mutate(payload, {
												onSuccess: () => setIsOfferFormOpen(false),
											})
										}
									/>
								)}

								{/* Input Pengirim Pesan */}
								<form
									onSubmit={handleSendMessage}
									className="flex items-center gap-2.5 border-t border-border-soft bg-white p-3.5"
								>
									<label htmlFor="chat-message-input" className="sr-only">
										Tulis pesan negosiasi
									</label>
									<input
										id="chat-message-input"
										type="text"
										value={draftText}
										onChange={(e) => setDraftText(e.target.value)}
										placeholder="Tulis pesan untuk berdiskusi..."
										className="min-h-[44px] flex-1 rounded-xl border border-border-soft bg-surface-page/70 px-3.5 text-sm text-pine-dark placeholder:text-pine-muted focus:border-teal-primary focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-primary"
									/>
									<button
										type="submit"
										disabled={
											!draftText.trim() || sendMessageMutation.isPending
										}
										aria-label="Kirim pesan"
										className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
									>
										<Send aria-hidden="true" className="h-4 w-4" />
										<span className="hidden sm:inline">Kirim</span>
									</button>
								</form>
							</>
						)}
					</section>
				</div>
			)}
		</>
	);

	if (isOwnerLayout) {
		return (
			<>
				<DashboardPageHeader
					breadcrumbs={["Portal Owner", "Pesan & Negosiasi"]}
					title="Pesan & Negosiasi Harga"
					description="Diskusikan jadwal menginap dan terbitkan penawaran harga khusus untuk calon tamu."
					onRefresh={() => refetchConversations()}
					isRefreshing={isFetchingConversations}
				/>

				<main className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 lg:px-7">
					{workspaceContent}
				</main>
			</>
		);
	}

	return (
		<div className="pb-12">
			{/* Hero Header Khusus Halaman Customer */}
			<section className="relative overflow-hidden border-b border-border-soft bg-white py-7">
				<GeometricCornerAccent variant="hero" />
				<div className="app-container relative z-10 flex items-center gap-4">
					<div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-tint text-teal-primary ring-1 ring-teal-primary/20 sm:flex">
						<MessageCircleMore aria-hidden="true" className="h-6 w-6" />
					</div>
					<div>
						<h1 className="text-2xl font-bold tracking-tight text-pine-dark sm:text-3xl">
							Pesan &amp; Negosiasi Harga
						</h1>
						<p className="mt-1 max-w-2xl text-sm text-pine-muted">
							Tanyakan ketersediaan serta negosiasikan tarif khusus langsung
							dengan pengelola villa.
						</p>
					</div>
				</div>
			</section>

			<div className="app-container mt-6">{workspaceContent}</div>
		</div>
	);
}