import type { Metadata } from "next";
import { cachedSettings } from "@/lib/data";
import { defaultDisclaimerHtml, resolveLegalHtml } from "@/lib/legal-content";
import { buildMetadata } from "@/lib/seo";
import { CmsPage } from "@/components/layout/cms-page";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "Disclaimer for content published on F2F News Channel.",
  path: "/disclaimer",
});

export default async function DisclaimerPage() {
  const s = await cachedSettings();
  const html = resolveLegalHtml(
    s?.disclaimer,
    defaultDisclaimerHtml({
      name: s?.websitename,
      email: s?.contactemail,
      phone: s?.contactphone,
      address: s?.contactaddress,
    }),
  );

  return (
    <CmsPage
      title="Disclaimer"
      path="/disclaimer"
      kind="disclaimer"
      eyebrow="Content notice"
      updatedLabel="Covers news articles, videos and related editorial material"
      intro="Important limits on how news, videos and other content on F2F News Channel should be used."
      sections={[{ html }]}
    />
  );
}
