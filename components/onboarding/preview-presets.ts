export interface PreviewProject {
  name: string;
  client: string;
  clientInitials: string;
  status: string;
  progress: number;
  due: string;
  unread: number;
}

export interface PreviewTask {
  title: string;
  assignee: "You" | "Client";
  priority: "HIGH" | "MEDIUM" | "URGENT";
  done: boolean;
}

export interface PreviewFile {
  name: string;
  ext: string;
  size: string;
  uploadedBy: string;
}

export interface PreviewNotification {
  id: string;
  actor: string;
  initials: string;
  action: string;
  time: string;
}

export interface CraftPreviewPreset {
  projects: PreviewProject[];
  tasks: PreviewTask[];
  files: PreviewFile[];
  clientMessage: {
    sender: string;
    initials: string;
    time: string;
    body: string;
    reply: string;
  };
  notifications: PreviewNotification[];
}

export const CRAFT_PRESETS: Record<string, CraftPreviewPreset> = {
  "Software Development": {
    projects: [
      {
        name: "Northstar Web App",
        client: "Clara Jensen",
        clientInitials: "CJ",
        status: "In Review",
        progress: 82,
        due: "May 24",
        unread: 2,
      },
      {
        name: "Kova Public API v2",
        client: "Marcus Reed",
        clientInitials: "MR",
        status: "Active",
        progress: 58,
        due: "Jun 02",
        unread: 0,
      },
      {
        name: "Lumen Customer Portal",
        client: "Elena Vance",
        clientInitials: "EV",
        status: "Active",
        progress: 34,
        due: "Jun 18",
        unread: 1,
      },
    ],
    tasks: [
      {
        title: "Review staging build & OAuth flow",
        assignee: "Client",
        priority: "HIGH",
        done: true,
      },
      {
        title: "Finalize Postgres RLS security policies",
        assignee: "You",
        priority: "URGENT",
        done: false,
      },
      {
        title: "Approve production domain cutover",
        assignee: "Client",
        priority: "MEDIUM",
        done: false,
      },
    ],
    files: [
      {
        name: "Architecture-Spec-v2.pdf",
        ext: "PDF",
        size: "3.4 MB",
        uploadedBy: "You",
      },
      {
        name: "staging-release-notes.md",
        ext: "MD",
        size: "128 KB",
        uploadedBy: "You",
      },
      {
        name: "brand-assets-bundle.zip",
        ext: "ZIP",
        size: "14.2 MB",
        uploadedBy: "Clara",
      },
    ],
    clientMessage: {
      sender: "Clara Jensen",
      initials: "CJ",
      time: "2m ago",
      body: "Staging link feels super fast — auth and file downloads worked cleanly. Ready to push to prod!",
      reply:
        "Awesome! Marking the staging review complete and preparing the production release now.",
    },
    notifications: [
      {
        id: "dev-1",
        actor: "Clara Jensen",
        initials: "CJ",
        action: "approved staging build on Northstar Web App",
        time: "Just now",
      },
      {
        id: "dev-2",
        actor: "Marcus Reed",
        initials: "MR",
        action: "uploaded openapi-schema.json (420 KB)",
        time: "4m ago",
      },
      {
        id: "dev-3",
        actor: "Elena Vance",
        initials: "EV",
        action: "accepted private invite to Lumen Portal",
        time: "12m ago",
      },
      {
        id: "dev-4",
        actor: "Clara Jensen",
        initials: "CJ",
        action: "marked 'Review OAuth flow' as Done",
        time: "28m ago",
      },
    ],
  },
  "Product & UI Design": {
    projects: [
      {
        name: "Lumen Design System",
        client: "Sofia Patel",
        clientInitials: "SP",
        status: "In Review",
        progress: 88,
        due: "May 22",
        unread: 3,
      },
      {
        name: "Kova iOS App Redesign",
        client: "David Kim",
        clientInitials: "DK",
        status: "Active",
        progress: 64,
        due: "Jun 05",
        unread: 1,
      },
      {
        name: "Checkout Flow Prototype",
        client: "Hannah Brooks",
        clientInitials: "HB",
        status: "Active",
        progress: 42,
        due: "Jun 14",
        unread: 0,
      },
    ],
    tasks: [
      {
        title: "Approve homepage hero typography",
        assignee: "Client",
        priority: "HIGH",
        done: true,
      },
      {
        title: "Deliver interactive Figma prototype",
        assignee: "You",
        priority: "URGENT",
        done: false,
      },
      {
        title: "Export dark-mode component tokens",
        assignee: "You",
        priority: "MEDIUM",
        done: false,
      },
    ],
    files: [
      {
        name: "Homepage-Hero-v3.fig",
        ext: "FIG",
        size: "22.8 MB",
        uploadedBy: "You",
      },
      {
        name: "Component-Tokens.json",
        ext: "JSON",
        size: "84 KB",
        uploadedBy: "You",
      },
      {
        name: "Product-Photos-Raw.zip",
        ext: "ZIP",
        size: "19.5 MB",
        uploadedBy: "Sofia",
      },
    ],
    clientMessage: {
      sender: "Sofia Patel",
      initials: "SP",
      time: "1m ago",
      body: "Love the new spacing and dark-mode contrast on the hero — officially approved on our side!",
      reply:
        "Thank you! Exporting the final Figma components and dropping the token spec into Files now.",
    },
    notifications: [
      {
        id: "des-1",
        actor: "Sofia Patel",
        initials: "SP",
        action: "approved Homepage-Hero-v3.fig",
        time: "Just now",
      },
      {
        id: "des-2",
        actor: "David Kim",
        initials: "DK",
        action: "left a comment on Kova iOS Redesign",
        time: "6m ago",
      },
      {
        id: "des-3",
        actor: "Hannah Brooks",
        initials: "HB",
        action: "joined Checkout Flow via private invite",
        time: "18m ago",
      },
      {
        id: "des-4",
        actor: "Sofia Patel",
        initials: "SP",
        action: "uploaded Product-Photos-Raw.zip (19.5 MB)",
        time: "34m ago",
      },
    ],
  },
  "Brand & Creative": {
    projects: [
      {
        name: "Atelier Full Rebrand",
        client: "Amara Okafor",
        clientInitials: "AO",
        status: "In Review",
        progress: 91,
        due: "May 20",
        unread: 2,
      },
      {
        name: "Solstice Packaging Suite",
        client: "Lucas Meyer",
        clientInitials: "LM",
        status: "Active",
        progress: 54,
        due: "Jun 09",
        unread: 0,
      },
      {
        name: "Launch Campaign Deck",
        client: "Nadia Ali",
        clientInitials: "NA",
        status: "Active",
        progress: 37,
        due: "Jun 21",
        unread: 1,
      },
    ],
    tasks: [
      {
        title: "Sign off primary wordmark & monogram",
        assignee: "Client",
        priority: "HIGH",
        done: true,
      },
      {
        title: "Upload print-ready CMYK packaging proofs",
        assignee: "You",
        priority: "URGENT",
        done: false,
      },
      {
        title: "Approve launch social templates",
        assignee: "Client",
        priority: "MEDIUM",
        done: false,
      },
    ],
    files: [
      {
        name: "Atelier-Brand-Book-v2.pdf",
        ext: "PDF",
        size: "16.4 MB",
        uploadedBy: "You",
      },
      {
        name: "Primary-Wordmarks.svg",
        ext: "SVG",
        size: "640 KB",
        uploadedBy: "You",
      },
      {
        name: "Print-Dielines-Final.ai",
        ext: "AI",
        size: "11.2 MB",
        uploadedBy: "Lucas",
      },
    ],
    clientMessage: {
      sender: "Amara Okafor",
      initials: "AO",
      time: "3m ago",
      body: "The new typography system and monogram feel iconic — sending the brand book to our team today.",
      reply:
        "So glad you love it! I just uploaded the vector SVG package and print proofs to Files.",
    },
    notifications: [
      {
        id: "br-1",
        actor: "Amara Okafor",
        initials: "AO",
        action: "signed off Atelier-Brand-Book-v2.pdf",
        time: "Just now",
      },
      {
        id: "br-2",
        actor: "Lucas Meyer",
        initials: "LM",
        action: "uploaded Print-Dielines-Final.ai (11.2 MB)",
        time: "9m ago",
      },
      {
        id: "br-3",
        actor: "Nadia Ali",
        initials: "NA",
        action: "accepted invite to Launch Campaign Deck",
        time: "22m ago",
      },
      {
        id: "br-4",
        actor: "Amara Okafor",
        initials: "AO",
        action: "marked 'Sign off primary wordmark' Done",
        time: "41m ago",
      },
    ],
  },
  "Consulting & Strategy": {
    projects: [
      {
        name: "Q3 Growth & GTM Audit",
        client: "Daniel Brooks",
        clientInitials: "DB",
        status: "In Review",
        progress: 79,
        due: "May 27",
        unread: 1,
      },
      {
        name: "SaaS Pricing Restructure",
        client: "Priya Nair",
        clientInitials: "PN",
        status: "Active",
        progress: 60,
        due: "Jun 11",
        unread: 2,
      },
      {
        name: "Executive Retention Model",
        client: "Tom Chen",
        clientInitials: "TC",
        status: "Active",
        progress: 45,
        due: "Jun 25",
        unread: 0,
      },
    ],
    tasks: [
      {
        title: "Review Q3 executive roadmap deck",
        assignee: "Client",
        priority: "HIGH",
        done: true,
      },
      {
        title: "Finalize pricing tier sensitivity model",
        assignee: "You",
        priority: "URGENT",
        done: false,
      },
      {
        title: "Approve phase 2 KPI benchmarks",
        assignee: "Client",
        priority: "MEDIUM",
        done: false,
      },
    ],
    files: [
      {
        name: "Q3-Executive-Roadmap.pdf",
        ext: "PDF",
        size: "5.8 MB",
        uploadedBy: "You",
      },
      {
        name: "Pricing-Sensitivity-Model.xlsx",
        ext: "XLSX",
        size: "1.9 MB",
        uploadedBy: "You",
      },
      {
        name: "Cohort-Export-2026.csv",
        ext: "CSV",
        size: "2.4 MB",
        uploadedBy: "Daniel",
      },
    ],
    clientMessage: {
      sender: "Daniel Brooks",
      initials: "DB",
      time: "Just now",
      body: "The board loved the Q3 roadmap deck — super clear priorities. Let's kick off phase 2 next week!",
      reply:
        "Great news! I added the Phase 2 kickoff milestones to Tasks and uploaded the updated model.",
    },
    notifications: [
      {
        id: "con-1",
        actor: "Daniel Brooks",
        initials: "DB",
        action: "approved Q3-Executive-Roadmap.pdf",
        time: "Just now",
      },
      {
        id: "con-2",
        actor: "Priya Nair",
        initials: "PN",
        action: "uploaded Cohort-Export-2026.csv (2.4 MB)",
        time: "7m ago",
      },
      {
        id: "con-3",
        actor: "Tom Chen",
        initials: "TC",
        action: "joined Executive Retention Model",
        time: "19m ago",
      },
      {
        id: "con-4",
        actor: "Daniel Brooks",
        initials: "DB",
        action: "completed 'Review executive roadmap deck'",
        time: "35m ago",
      },
    ],
  },
};

export function getCraftPreset(discipline: string): CraftPreviewPreset {
  return CRAFT_PRESETS[discipline] ?? CRAFT_PRESETS["Software Development"];
}
