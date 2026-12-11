import { sanitizeContent } from "@/lib/sanitize";
import { cn } from "@/lib/utils";

const HAS_HTML = /<\/?[a-z][\s\S]*>/i;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** CMS fields may hold TipTap HTML or plain text from a textarea - support both. */
function toHtml(content: string) {
  if (HAS_HTML.test(content)) return content;
  return content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br />")}</p>`)
    .join("");
}

/** Renders sanitized rich text (article body or CMS page content). */
export function ArticleContent({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      className={cn("article-body", className)}
      dangerouslySetInnerHTML={{ __html: sanitizeContent(toHtml(html)) }}
    />
  );
}
