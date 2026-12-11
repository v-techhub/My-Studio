import * as React from "react";

export interface ReplacedToolItem {
  id: string;
  label: string;
  replaces: "Messages" | "Files" | "Tasks";
}

export const REPLACED_TOOLS: ReplacedToolItem[] = [
  { id: "WhatsApp", label: "WhatsApp", replaces: "Messages" },
  { id: "Google Drive", label: "Google Drive", replaces: "Files" },
  { id: "Trello", label: "Trello", replaces: "Tasks" },
  { id: "Gmail", label: "Gmail", replaces: "Messages" },
  { id: "Notion", label: "Notion", replaces: "Tasks" },
  { id: "Slack", label: "Slack", replaces: "Messages" },
];

export function ToolBrandIcon({
  id,
  className = "h-5 w-5",
}: {
  id: string;
  className?: string;
}) {
  switch (id) {
    case "WhatsApp":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#25D366" />
          <path
            fill="#FFFFFF"
            d="M17.2 14.6c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.15-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.91-2.2-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.08-.79.37-.27.3-1.03 1-1.03 2.45 0 1.44 1.06 2.83 1.2 3.03.15.2 2.08 3.17 5.04 4.44.7.3 1.25.49 1.68.62.7.22 1.35.19 1.85.12.57-.09 1.75-.72 2-1.41.24-.7.24-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"
          />
        </svg>
      );

    case "Google Drive":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path fill="#0066DA" d="M4.8 19.2 8.2 13.3H21.2L17.8 19.2H4.8Z" />
          <path fill="#00AC47" d="M8.8 4.8H15.2L21.2 15.2L17.8 19.2L8.8 4.8Z" />
          <path fill="#FFBA00" d="M8.8 4.8L2.8 15.2L4.8 19.2L11.6 9.5L8.8 4.8Z" />
          <path fill="#2684FC" d="M4.8 19.2L8.2 13.3L11.6 19.2H4.8Z" />
        </svg>
      );

    case "Trello":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#0052CC" />
          <rect x="5.5" y="5.5" width="5.2" height="11.5" rx="1.2" fill="#FFFFFF" />
          <rect x="13.3" y="5.5" width="5.2" height="7.5" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    case "Gmail":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2.5" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1" />
          <path fill="#EA4335" d="M4 6.5V18H7V10.5L12 14.2L17 10.5V18H20V6.5L12 12.2L4 6.5Z" />
          <path fill="#4285F4" d="M4 6.5V18H7V10.5L4 8.2V6.5Z" />
          <path fill="#34A853" d="M20 6.5V18H17V10.5L20 8.2V6.5Z" />
          <path fill="#FBBC05" d="M17 10.5L20 8.2V6.5L17 8.7V10.5Z" />
        </svg>
      );

    case "Notion":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#FFFFFF" stroke="#27272A" strokeWidth="1.4" />
          <path
            fill="#09090B"
            d="M7.5 17V7.5H9.6L14.3 13.8V7.5H16.5V17H14.5L9.7 10.6V17H7.5Z"
          />
        </svg>
      );

    case "Slack":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#E01E5A"
            d="M6.2 14.8a2 2 0 1 1-2-2h2v2zm1 0a2 2 0 1 1 4 0v5a2 2 0 1 1-4 0v-5z"
          />
          <path
            fill="#36C5F0"
            d="M9.2 6.2a2 2 0 1 1 2-2v2h-2zm0 1a2 2 0 1 1 0 4h-5a2 2 0 1 1 0-4h5z"
          />
          <path
            fill="#2EB67D"
            d="M17.8 9.2a2 2 0 1 1 2 2h-2v-2zm-1 0a2 2 0 1 1-4 0v-5a2 2 0 1 1 4 0v5z"
          />
          <path
            fill="#ECB22E"
            d="M14.8 17.8a2 2 0 1 1-2 2v-2h2zm0-1a2 2 0 1 1 0-4h5a2 2 0 1 1 0 4h-5z"
          />
        </svg>
      );

    default:
      return null;
  }
}
