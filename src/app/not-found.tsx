import type { Metadata } from "next";
import Link from "next/link";
import { Home, Newspaper } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { SearchForm } from "@/components/forms/search-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PublicShell>
      <div className="container-page flex flex-col items-center py-16 text-center">
        <p className="text-7xl font-extrabold text-brand">404</p>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Page not found</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          The page you are looking for may have been moved or no longer exists. Try searching, or
          head back to the latest headlines.
        </p>
        <SearchForm id="not-found-search" className="mt-6 w-full max-w-sm" />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <Home /> Home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/latest-news">
              <Newspaper /> Latest news
            </Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}
