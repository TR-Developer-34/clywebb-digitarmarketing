import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/auth";
import { useTier } from "@/lib/tier";
import { getRadarCredits } from "@/lib/radar-credits.functions";

export function useRadarCredits() {
  const { user } = useAuth();
  const { tier } = useTier();
  const fetchCredits = useServerFn(getRadarCredits);
  return useQuery({ queryKey: ["radar-credits", user?.id, tier],
    queryFn: () => fetchCredits(), enabled: Boolean(user), staleTime: 15_000,
    refetchInterval: 30_000, refetchOnWindowFocus: true });
}