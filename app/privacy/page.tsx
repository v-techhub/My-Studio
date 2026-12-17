import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSection,
} from "@/components/legal/legal-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy — ShipDesk",
  description:
    "How ShipDesk (shipdesk.space) collects, protects, and uses your account, project, and client workspace data.",
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "overview",
    number: "01",
    title: "Overview & Scope",
    paragraphs: [
      "ShipDesk (\"ShipDesk\", \"we\", \"our\", or \"us\") operates the client workspace platform available at shipdesk.space. This Privacy Policy explains what personal information we collect when you sign up, collaborate in a project workspace, or visit our website, how we use it, and the controls you have over your data.",
      "We built ShipDesk for freelancers, studios, and their clients. We never sell your personal data, never serve third-party ads, and isolate every project workspace with database Row-Level Security (RLS).",
    ],
  },
  {
    id: "information-we-collect",
    number: "02",
    title: "Information We Collect",
    paragraphs: [
      "We collect only the information required to provide a fast, reliable client workspace:",
    ],
    bullets: [
      "Account & Profile Details: Your name, email address, profile photo (including from Google OAuth if you choose \"Continue with Google\"), studio name, and workspace preferences.",
      "Workspace & Project Content: Projects, tasks, timelines, messages, client records, and files you upload to private project vaults.",
      "Authentication & Session Data: Secure HTTP-only session cookies and basic security logs (such as timestamps and error diagnostics) used to keep accounts safe.",
      "Notification & Connector Settings: Your email notification preferences and any optional third-party webhook or connector configurations you explicitly enable in Settings.",
    ],
  },
  {
    id: "google-oauth",
    number: "03",
    title: "Google Sign-In & OAuth Data",
    paragraphs: [
      "When you sign in with Google, we request only basic identity scopes (your name, email address, and profile picture) to create or authenticate your ShipDesk account.",
      "ShipDesk's use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. We do not access your Gmail messages, Google Drive files, or Google Calendar unless you explicitly connect an integration in the future.",
    ],
  },
  {
    id: "how-we-use",
    number: "04",
    title: "How We Use Your Information",
    paragraphs: [
      "We use the information we collect strictly to operate and improve ShipDesk:",
    ],
    bullets: [
      "Authenticate your identity and enforce project-level access controls between studio owners and invited clients.",
      "Store and deliver your tasks, messages, timelines, and private project files in real time.",
      "Send transactional emails you expect — such as account verification, password resets, client project invitations, and notification alerts (which you can toggle on or off in Settings).",
      "Prevent abuse, debug technical issues, and maintain platform uptime.",
    ],
  },
  {
    id: "subprocessors",
    number: "05",
    title: "Trusted Infrastructure & Subprocessors",
    paragraphs: [
      "We partner with vetted infrastructure providers to run ShipDesk securely:",
    ],
    bullets: [
      "Supabase (Database, Authentication, Realtime, and Private File Storage) — enforces strict Row-Level Security so only authorized project members can read or download workspace assets.",
      "Resend (Transactional Email Delivery) — delivers authentication emails, client invite links, and project notification alerts from shipdesk.space.",
      "Cloud Hosting (Vercel / Edge Infrastructure) — serves the web application over encrypted HTTPS/TLS connections.",
    ],
  },
  {
    id: "security-retention",
    number: "06",
    title: "Data Security & Retention",
    paragraphs: [
      "All data is encrypted in transit via TLS and encrypted at rest by our cloud infrastructure providers. Private project files are served exclusively via short-lived signed URLs after verifying project membership.",
      "We retain your workspace data for as long as your account remains active. You may delete individual files, tasks, or projects at any time, or request full account deletion by emailing privacy@shipdesk.space. Upon deletion, associated records and storage objects are permanently purged within 30 days.",
    ],
  },
  {
    id: "your-rights",
    number: "07",
    title: "Your Privacy Rights",
    paragraphs: [
      "Depending on your location (including the EEA, UK, and California), you have the right to access, correct, export, or delete your personal information, as well as opt out of non-essential notification emails directly from Settings → Notifications.",
      "To exercise any of these rights or ask questions about how ShipDesk handles your data, contact us at privacy@shipdesk.space.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      activeDoc="privacy"
      badge="Privacy Policy"
      title="Your studio data belongs to you."
      subtitle="We collect only what is needed to power your client workspaces, protect every project with Row-Level Security, and never sell your data."
      effectiveDate="December 17, 2026"
      readTime="3 min read"
      highlights={[
        {
          label: "Zero Data Sales",
          text: "We never sell, rent, or trade your personal or client project data to third parties.",
        },
        {
          label: "Private By Default",
          text: "Every project chat, task list, and file vault is isolated with strict Row-Level Security.",
        },
        {
          label: "Full Control",
          text: "Toggle email notifications, remove files, or request full account deletion anytime.",
        },
      ]}
      sections={PRIVACY_SECTIONS}
      contactEmail="privacy@shipdesk.space"
    />
  );
}
