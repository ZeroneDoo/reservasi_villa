export const reservationKeys = {
  all: ["reservations"] as const,
  lists: () => [...reservationKeys.all, "list"] as const,
  detail: (id: string) => [...reservationKeys.all, "detail", id] as const,
};