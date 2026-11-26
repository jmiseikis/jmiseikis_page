import { useQuery } from "@tanstack/react-query";
import { SHEET_URLS, SheetFormatError, VCS_REQUIRED, fetchSheet, toInvestors } from "@/lib/sheets";

/** Swiss VCs and funds from the public Google Sheet, mapped by header name and cached by React Query. */
export function useSwissVcs() {
  return useQuery({
    queryKey: ["sheet", "vcs"],
    queryFn: async () => toInvestors(await fetchSheet(SHEET_URLS.vcs, VCS_REQUIRED)),
    staleTime: 10 * 60 * 1000,
    retry: (failureCount, error) => !(error instanceof SheetFormatError) && failureCount < 2,
  });
}