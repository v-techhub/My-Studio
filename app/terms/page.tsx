import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSection,
} from "@/components/legal/legal-page-shell";

export const metadata: Metadata = {
  title: "Terms of Service — ShipDesk",
  description:
    "Terms governing your use of ShipDesk (shipdesk.space), including studio workspaces, client portals, and acceptable use.",
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    number: "01",
    title: "Acceptance of Terms",
    paragraphs: [
      "By creating an account, accessing a client portal, or using ShipDesk at shipdesk.space (the \"Service\"), you agree to these Terms of Service and our Privacy Policy. If you are using ShipDesk on behalf of a studio, agency, or company, you represent that you have authority to bind that organization to these terms.",
    ],
  },
  {
    id: "accounts",
    number: "02",
    title: "Accounts, Studios & Client Portals",
    paragraphs: [
      "You are responsible for maintaining the confidentiality of your login credentials and for all activity occurring under your account.",
    ],
    bullets: [
      "Studio Owners control workspace settings, client invitations, project memberships, and billing.",
      "Invited Clients receive scoped access only to the specific projects they are invited to join.",
      "You must provide accurate account information and promptly notify us at legal@shipdesk.space if you suspect unauthorized access.",
    ],
  },
  {
    id: "your-content",
    number: "03",
    title: "Your Content & Intellectual Property",
    paragraphs: [
      "You retain 100% ownership of all deliverables, briefs, messages, designs, and files you upload to ShipDesk (\"Customer Content\").",
      "You grant ShipDesk a limited, non-exclusive license solely to host, transmit, display, and back up your Customer Content as necessary to provide the Service to you and your invited project members. We claim no ownership over your client work.",
    ],
  },
  {
    id: "acceptable-use",
    number: "04",
    title: "Acceptable Use",
    paragraphs: [
      "To keep ShipDesk safe and reliable for all studios and clients, you agree not to:",
    ],
    bullets: [
      "Upload malware, unlawful material, or content that infringes another party's intellectual property rights.",
      "Attempt to bypass access controls, probe vulnerabilities, or disrupt the integrity of our infrastructure.",
      "Use ShipDesk's email or invitation features to send unsolicited bulk spam.",
    ],
  },
  {
    id: "plans-billing",
    number: "05",
    title: "Plans, Trials & Billing",
    paragraphs: [
      "ShipDesk offers a free Starter tier and optional paid Pro upgrades. If you subscribe to a paid plan, fees are billed in advance on a monthly or annual cycle and renew automatically unless cancelled prior to the renewal date.",
      "You may cancel your subscription at any time; access to paid features continues through the end of your current billing period.",
    ],
  },
  {
    id: "availability-liability",
    number: "06",
    title: "Service Availability & Limitation of Liability",
    paragraphs: [
      "We strive to maintain high availability and regular backups, but the Service is provided on an \"as is\" and \"as available\" basis without warranties of any kind, whether express or implied.",
      "To the maximum extent permitted by law, ShipDesk shall not be liable for any indirect, incidental, special, or consequential damages, or any loss of profits or data arising from your use of the Service. Our aggregate liability for any claim relating to the Service is limited to the amount you paid ShipDesk in the 12 months preceding the claim.",
    ],
  },
  {
    id: "changes-contact",
    number: "07",
    title: "Updates & Contact",
    paragraphs: [
      "We may update these Terms from time to time as ShipDesk evolves. Material changes will be communicated via email or an in-app notice before taking effect. Continued use of the Service after updates constitutes acceptance of the revised Terms.",
      "For any questions regarding these Terms, contact us at legal@shipdesk.space.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      activeDoc="terms"
      badge="Terms of Service"
      title="Clear, fair terms for studios and clients."
      subtitle="Plain-language terms explaining how ShipDesk works, why you keep 100% ownership of your work, and what we expect from every workspace."
      effectiveDate="December 17, 2026"
      readTime="3 min read"
      highlights={[
        {
          label: "You Own Your Work",
          text: "Every brief, design file, and deliverable uploaded to ShipDesk stays 100% yours.",
        },
        {
          label: "Scoped Client Access",
          text: "Clients only see the exact projects you invite them to — never your wider studio.",
        },
        {
          label: "No Lock-In",
          text: "Download your files, cancel paid upgrades anytime, or close your account cleanly.",
        },
      ]}
      sections={TERMS_SECTIONS}
      contactEmail="legal@shipdesk.space"
    />
  );
}
