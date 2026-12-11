import type { Metadata } from "next";
import { cachedSettings } from "@/lib/data";
import { defaultPrivacyPolicyHtml, resolveLegalHtml } from "@/lib/legal-content";
import { buildMetadata } from "@/lib/seo";
import { CmsPage } from "@/components/layout/cms-page";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How F2F News Channel collects, uses and protects your information.",
  path: "/privacy-policy",
});

export default async function PrivacyPolicyPage() {
  const s = await cachedSettings();
  const html = resolveLegalHtml(
    s?.privatypolicy,
    defaultPrivacyPolicyHtml({
      name: s?.websitename,
      email: s?.contactemail,
      phone: s?.contactphone,
      address: s?.contactaddress,
    }),
  );

  return (
    <CmsPage
      title="Privacy Policy"
      path="/privacy-policy"
      kind="privacy"
      eyebrow="Privacy & data"
      updatedLabel="Applies to website visitors, subscribers and form submissions"
      intro="How F2F News Channel collects, uses and protects your information across our website and digital services."
      sections={[{ html }]}
    />
  );
}
