import Form from "next/form";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchFormProps = {
  defaultValue?: string;
  className?: string;
  inputClassName?: string;
  id?: string;
  placeholder?: string;
  /** light: default white field; dark: translucent field for navy heroes */
  tone?: "light" | "dark";
};

/**
 * GET form to /latest-news?q=… - works without JS and does a client-side
 * navigation when JS is available (next/form).
 */
export function SearchForm({
  defaultValue,
  className,
  inputClassName,
  id = "site-search",
  placeholder = "Search news…",
  tone = "light",
}: SearchFormProps) {
  const dark = tone === "dark";

  return (
    <Form action="/latest-news" role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search news
      </label>
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={100}
        autoComplete="off"
        className={cn(
          "w-full border text-sm outline-none transition focus-visible:ring-2",
          dark
            ? "h-11 rounded-lg border-white/20 bg-white/10 pl-4 pr-11 text-white placeholder:text-white/55 focus-visible:border-white/45 focus-visible:ring-white/25"
            : "h-10 rounded-md border-input bg-white pl-3 pr-10 text-body placeholder:text-muted-foreground focus-visible:border-bright focus-visible:ring-bright/30",
          inputClassName,
        )}
      />
      <button
        type="submit"
        aria-label="Search"
        className={cn(
          "absolute right-0 top-0 flex items-center justify-center transition-colors",
          dark
            ? "h-11 w-11 text-white/80 hover:text-white"
            : "h-10 w-10 text-navy hover:text-brand",
        )}
      >
        <Search className="size-4" aria-hidden="true" />
      </button>
    </Form>
  );
}
