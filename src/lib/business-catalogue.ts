import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "./auth";
import { getBusinessCatalogue } from "./business-read.functions";
import type { Business } from "./mock-data";

const EMPTY: Business[] = [];
export function useBusinessCatalogue(includeHidden = false) {
  const fetchCatalogue = useServerFn(getBusinessCatalogue);
  const { user, isModerator, loading } = useAuth();
  const query = useQuery({
    queryKey: ["business-catalogue", user?.id ?? "anon", isModerator, includeHidden],
    queryFn: () => fetchCatalogue({ data: { includeHidden } }),
    enabled: !loading,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  return { ...query, data: query.data ?? EMPTY };
}