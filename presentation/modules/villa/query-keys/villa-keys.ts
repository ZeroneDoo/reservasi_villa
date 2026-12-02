import { VillaSearchFilterDTO } from "@/data/dto/villa.dto";

export const villaKeys = {
  all: ["villas"] as const,
  lists: () => [...villaKeys.all, "list"] as const,
  list: (filters?: VillaSearchFilterDTO) => [...villaKeys.lists(), filters ?? {}] as const,
  details: () => [...villaKeys.all, "detail"] as const,
  detail: (slug: string) => [...villaKeys.details(), slug] as const,
};