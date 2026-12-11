"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

function formatToday() {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

/**
 * Today's date, rendered on the client only so the prerendered shell stays
 * static (and never goes stale / hydration-mismatches around midnight).
 */
export function TodayDate({ className }: { className?: string }) {
  const label = useSyncExternalStore(noopSubscribe, formatToday, () => "");
  return (
    <time suppressHydrationWarning className={className}>
      {label}
    </time>
  );
}
