import { Loader2 } from "lucide-react";

/** Suspense fallback for every dashboard page so navigations show the shell instantly. */
export default function DashboardLoading() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="size-7 animate-spin text-[#071B55]" aria-label="Loading" />
    </div>
  );
}
