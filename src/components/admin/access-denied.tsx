import { cardPad, pageTitle } from "@/components/admin/ui";

export function AccessDenied({
  title = "Access restricted",
  message = "Your role does not allow this section. Ask an owner or manager if you need access.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="space-y-4">
      <h1 className={pageTitle}>{title}</h1>
      <div className={cardPad}>
        <p className="text-sm text-slate-600">{message}</p>
      </div>
    </div>
  );
}
