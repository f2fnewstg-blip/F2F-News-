import { BRAND } from "@/lib/constants";

export const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

/** Treat empty or seed placeholder CMS HTML as missing so defaults can show. */
export function isMissingLegalHtml(html?: string | null) {
  const value = html?.trim();
  if (!value) return true;
  return /placeholder/i.test(value);
}

export function resolveLegalHtml(cmsHtml: string | null | undefined, fallback: string) {
  return isMissingLegalHtml(cmsHtml) ? fallback : cmsHtml!.trim();
}

type LegalContext = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
};

function contactBlock({ name, email, phone, address }: LegalContext) {
  const brand = name?.trim() || BRAND.name;
  const lines = [
    email ? `<li>Email: <a href="mailto:${email}">${email}</a></li>` : "",
    phone ? `<li>Phone: <a href="tel:${phone.replace(/\s+/g, "")}">${phone}</a></li>` : "",
    address ? `<li>Address: ${address}</li>` : "",
  ]
    .filter(Boolean)
    .join("");

  return `
    <h2>Contact</h2>
    <p>For questions about this page, contact ${brand}:</p>
    ${lines ? `<ul>${lines}</ul>` : `<p>Please use our <a href="/contact-us">Contact Us</a> page.</p>`}
    <p>You can also reach us through the <a href="/contact-us">Contact Us</a> page.</p>
  `;
}

export function defaultPrivacyPolicyHtml(ctx: LegalContext = {}) {
  const brand = ctx.name?.trim() || BRAND.name;
  return `
    <p>This Privacy Policy explains how ${brand} (“we”, “us”, “our”) collects, uses and protects information when you visit our website, subscribe to updates, submit forms or otherwise interact with our digital services.</p>
    <p>By using this website, you agree to the practices described here. If you do not agree, please stop using the site.</p>

    <h2>Information we collect</h2>
    <p>We may collect:</p>
    <ul>
      <li><strong>Information you provide</strong> — such as name, email address, phone number and message details when you contact us, enquire about advertising or subscribe to newsletters.</li>
      <li><strong>Usage information</strong> — such as pages viewed, referring links, approximate location, browser type and device information through standard analytics and server logs.</li>
      <li><strong>Cookies and similar technologies</strong> — used to remember preferences, improve performance and understand how the site is used.</li>
    </ul>

    <h2>How we use information</h2>
    <p>We use collected information to:</p>
    <ul>
      <li>Operate, maintain and improve the ${brand} website and services</li>
      <li>Respond to enquiries, tips, advertising requests and support messages</li>
      <li>Send newsletters or updates when you opt in</li>
      <li>Monitor traffic, diagnose technical issues and protect against misuse</li>
      <li>Comply with legal obligations where required</li>
    </ul>

    <h2>Sharing of information</h2>
    <p>We do not sell your personal information. We may share limited data with trusted service providers who help us host the website, send email, analyse traffic or secure our systems — only as needed to provide those services. We may also disclose information if required by law or to protect the rights, safety and integrity of ${brand}, our users or the public.</p>

    <h2>Cookies</h2>
    <p>Cookies help the site work correctly and help us understand audience trends. You can control cookies through your browser settings. Disabling some cookies may affect certain features.</p>

    <h2>Data retention and security</h2>
    <p>We keep information only as long as needed for the purposes above, or as required by law. We apply reasonable technical and organisational measures to protect data, but no online transmission or storage method is completely secure.</p>

    <h2>Third-party links and embeds</h2>
    <p>Our pages may include links to other websites and embedded content such as YouTube videos. Those third parties have their own privacy practices. We are not responsible for their content or policies.</p>

    <h2>Children’s privacy</h2>
    <p>Our services are intended for a general audience. We do not knowingly collect personal information from children under 13. If you believe a child has provided us personal data, please contact us so we can delete it.</p>

    <h2>Your choices</h2>
    <p>Depending on applicable law, you may request access to, correction of, or deletion of personal information we hold about you, or ask to unsubscribe from marketing emails. Contact us using the details below and we will respond within a reasonable time.</p>

    <h2>Updates to this policy</h2>
    <p>We may update this Privacy Policy from time to time. The revised version will be posted on this page with an updated effective date where applicable. Continued use of the website after changes means you accept the updated policy.</p>

    ${contactBlock(ctx)}
  `.trim();
}

export function defaultTermsHtml(ctx: LegalContext = {}) {
  const brand = ctx.name?.trim() || BRAND.name;
  return `
    <p>Welcome to ${brand}. These Terms &amp; Conditions (“Terms”) govern your access to and use of our website, content and related digital services. By using this site, you agree to these Terms.</p>

    <h2>About ${brand}</h2>
    <p>${brand} is a Telugu digital news platform publishing news, videos and related editorial content for readers across Telangana, Andhra Pradesh and beyond.</p>

    <h2>Acceptable use</h2>
    <p>You agree to use this website only for lawful purposes. You must not:</p>
    <ul>
      <li>Attempt to disrupt, hack, scrape excessively or overload the website</li>
      <li>Post or transmit unlawful, harmful, defamatory or infringing material through our forms or channels</li>
      <li>Misrepresent your identity when contacting us</li>
      <li>Use our content in a way that violates these Terms or applicable law</li>
    </ul>

    <h2>Intellectual property</h2>
    <p>Unless otherwise stated, text, graphics, logos, videos, page layouts and other materials on this website are owned by ${brand} or used under licence. You may view and share links for personal, non-commercial use. You may not copy, republish, redistribute, modify or commercially exploit our content without prior written permission, except where fair dealing or other legal exceptions clearly apply.</p>

    <h2>News content and accuracy</h2>
    <p>We aim to publish timely and factual journalism. News develops quickly and information may change. Content is provided for general information and should not be treated as professional, legal, financial or medical advice. Please also read our <a href="/disclaimer">Disclaimer</a>.</p>

    <h2>User submissions</h2>
    <p>If you send tips, feedback, advertising enquiries or other materials, you grant ${brand} a non-exclusive right to use that information to operate and improve our services, respond to you and, where appropriate, follow up editorially — subject to our <a href="/privacy-policy">Privacy Policy</a>.</p>

    <h2>Third-party services</h2>
    <p>The website may include third-party embeds, links, maps, analytics or payment/communication tools. Your use of those services is subject to their own terms. ${brand} is not responsible for third-party websites or services.</p>

    <h2>Advertising</h2>
    <p>Advertising and sponsorship placements are subject to separate discussions and agreements. Submitting an advertising enquiry does not create a contract until both parties agree in writing. Learn more on our <a href="/advertise-with-us">Advertise with us</a> page.</p>

    <h2>Availability</h2>
    <p>We try to keep the website available and secure, but we do not guarantee uninterrupted access. We may suspend, update or discontinue features without notice for maintenance, security or operational reasons.</p>

    <h2>Limitation of liability</h2>
    <p>To the fullest extent permitted by law, ${brand} and its directors, staff and partners are not liable for any indirect, incidental, special or consequential loss arising from your use of, or inability to use, this website or reliance on its content.</p>

    <h2>Changes to these Terms</h2>
    <p>We may revise these Terms at any time by updating this page. Continued use of the website after changes means you accept the updated Terms.</p>

    <h2>Governing law</h2>
    <p>These Terms are governed by the laws of India. Courts in India shall have exclusive jurisdiction, without prejudice to any mandatory consumer protections that may apply.</p>

    ${contactBlock(ctx)}
  `.trim();
}

export function defaultDisclaimerHtml(ctx: LegalContext = {}) {
  const brand = ctx.name?.trim() || BRAND.name;
  return `
    <p>The information published on ${brand} is provided for general news and informational purposes only. By using this website, you acknowledge and accept this Disclaimer.</p>

    <h2>Editorial content</h2>
    <p>${brand} strives for accuracy, fairness and clarity in its reporting. However, news can change rapidly. Articles, headlines, captions, videos and related materials may be updated, corrected or clarified as new information becomes available.</p>

    <h2>No professional advice</h2>
    <p>Nothing on this website constitutes legal, medical, financial, investment or other professional advice. Readers should consult qualified professionals before making decisions based on information found here.</p>

    <h2>Opinions and external content</h2>
    <p>Opinion pieces, interviews, quotes and third-party statements reflect the views of the respective speakers or authors and not necessarily those of ${brand}. Embedded or linked third-party content, including social media and YouTube videos, is the responsibility of the original publishers.</p>

    <h2>Images and media</h2>
    <p>Images, thumbnails and media may be illustrative, sourced from partners, agencies, public platforms or created for editorial use. If you believe any media has been used incorrectly, please contact us so we can review it promptly.</p>

    <h2>No warranties</h2>
    <p>The website and its content are provided on an “as is” and “as available” basis. ${brand} does not warrant that the site will be error-free, uninterrupted, or free of harmful components, or that all content will always be complete or current.</p>

    <h2>Limitation of liability</h2>
    <p>To the maximum extent permitted by law, ${brand} shall not be responsible for any loss or damage arising from reliance on content published on this website or from use of the site.</p>

    <h2>Corrections</h2>
    <p>If you notice an error, please tell us through our <a href="/contact-us">Contact Us</a> page. We review credible correction requests and update content when appropriate.</p>

    <h2>Related policies</h2>
    <p>Please also review our <a href="/privacy-policy">Privacy Policy</a> and <a href="/terms-and-conditions">Terms &amp; Conditions</a>.</p>

    ${contactBlock(ctx)}
  `.trim();
}
