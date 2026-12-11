import type { Metadata } from "next";
import { cachedSettings } from "@/lib/data";
import { defaultTermsHtml, resolveLegalHtml } from "@/lib/legal-content";
import { buildMetadata } from "@/lib/seo";
import { CmsPage } from "@/components/layout/cms-page";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "The terms and conditions for using the F2F News Channel website.",
  path: "/terms-and-conditions",
});

export default async function TermsPage() {
  const s = await cachedSettings();
  const html = resolveLegalHtml(
    s?.termsandconditions,
    defaultTermsHtml({
      name: s?.websitename,
      email: s?.contactemail,
      phone: s?.contactphone,
      address: s?.contactaddress,
    }),
  );

  return (
    <CmsPage
      title="Terms & Conditions"
      path="/terms-and-conditions"
      kind="terms"
      eyebrow="Website terms"
      updatedLabel="Applies to all visitors and users of this website"
      intro="Rules for using the F2F News Channel website, content and related digital services."
      sections={[{ html }]}
    />
  );
}
