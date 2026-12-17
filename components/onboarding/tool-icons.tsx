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

    case "Figma":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path fill="#F24E1E" d="M8.5 2H12v6.6H8.5a3.3 3.3 0 0 1 0-6.6Z" />
          <path fill="#FF7262" d="M12 2h3.5a3.3 3.3 0 0 1 0 6.6H12V2Z" />
          <path fill="#1ABCFE" d="M15.5 8.6a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6Z" />
          <path fill="#A259FF" d="M8.5 8.6H12v6.6H8.5a3.3 3.3 0 0 1 0-6.6Z" />
          <path fill="#0ACF83" d="M8.5 15.2H12v3.3a3.3 3.3 0 1 1-3.5-3.3Z" />
        </svg>
      );

    case "Google Calendar":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1" />
          <path fill="#4285F4" d="M3 6.5A3.5 3.5 0 0 1 6.5 3h11A3.5 3.5 0 0 1 21 6.5V8H3V6.5Z" />
          <path fill="#34A853" d="M17 17h4v1a3 3 0 0 1-3 3h-1v-4Z" />
          <path fill="#FBBC05" d="M3 17h14v4H6.5A3.5 3.5 0 0 1 3 17.5V17Z" />
          <path fill="#EA4335" d="M17 8h4v9h-4V8Z" />
          <text x="10.2" y="15.3" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#18181B" fontFamily="system-ui, sans-serif">31</text>
        </svg>
      );

    case "Loom":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#625DF5" />
          <g stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round">
            <line x1="12" y1="5.5" x2="12" y2="9" />
            <line x1="12" y1="15" x2="12" y2="18.5" />
            <line x1="5.5" y1="12" x2="9" y2="12" />
            <line x1="15" y1="12" x2="18.5" y2="12" />
            <line x1="7.4" y1="7.4" x2="9.9" y2="9.9" />
            <line x1="14.1" y1="14.1" x2="16.6" y2="16.6" />
            <line x1="16.6" y1="7.4" x2="14.1" y2="9.9" />
            <line x1="9.9" y1="14.1" x2="7.4" y2="16.6" />
          </g>
          <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case "Stripe":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF" />
          <path
            fill="#FFFFFF"
            d="M11.6 9.8c0-.7.6-1 1.5-1 1.3 0 2.9.4 4.1 1.1V6.3c-1.4-.5-2.7-.8-4.1-.8-3.4 0-5.6 1.8-5.6 4.7 0 4.6 6.3 3.9 6.3 5.9 0 .8-.7 1.1-1.7 1.1-1.5 0-3.3-.6-4.7-1.4v3.6c1.6.7 3.2 1 4.7 1 3.5 0 5.9-1.7 5.9-4.7 0-5-6.4-4.1-6.4-5.9Z"
          />
        </svg>
      );

    case "Linear":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#5E6AD2" />
          <path
            fill="#FFFFFF"
            d="M5.6 14.3 9.7 18.4A7 7 0 0 1 5.6 14.3Zm-.6-2.4 7.1 7.1c-.4 0-.9-.1-1.3-.2l-5.6-5.6c-.1-.4-.2-.9-.2-1.3Zm.8-2.3 8.6 8.6c-.4.2-.8.4-1.2.5L5.3 10.8c.1-.4.3-.8.5-1.2Zm1.7-1.9 9.8 9.8c-.3.3-.6.5-1 .7L6.8 8.7c.2-.4.4-.7.7-1Zm2.3-1.4A7 7 0 0 1 18.7 15.2L9.8 6.3Z"
          />
        </svg>
      );

    default:
      return null;
  }
}
