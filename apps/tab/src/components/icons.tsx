import { LineIcon } from "@yaw/ui/icons";
import type React from "react";

export const SearchIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.8}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </LineIcon>
);

export const MicIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
  </LineIcon>
);

/** Lens: a viewfinder round a lens. */
export const LensIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <path d="M4 9V7.5A3.5 3.5 0 0 1 7.5 4H9M15 4h1.5A3.5 3.5 0 0 1 20 7.5V9M20 15v1.5a3.5 3.5 0 0 1-3.5 3.5H15M9 20H7.5A3.5 3.5 0 0 1 4 16.5V15" />
    <circle cx="12" cy="12" r="3.2" />
  </LineIcon>
);

/** AI Mode's spark. */
export const SparkIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.6}>
    <path d="M12 3.5c.6 4.6 3.3 7.4 8 8-4.7.6-7.4 3.4-8 8-.6-4.6-3.3-7.4-8-8 4.7-.6 7.4-3.4 8-8Z" />
  </LineIcon>
);

/** The launcher's nine dots. */
export const AppsIcon = (): React.ReactElement => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />))}
  </svg>
);

export const AccountIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.6}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="10" r="3.2" />
    <path d="M6.3 18.2a7.2 7.2 0 0 1 11.4 0" />
  </LineIcon>
);

/** Chrome's own settings gear (Material "settings", filled), so the button reads at a glance. */
export const SettingsIcon = (): React.ReactElement => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41L9.25 5.35c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6Z"
    />
  </svg>
);

export const FolderIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v7.8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z" />
  </LineIcon>
);

export const ChevronIcon = ({ className }: { className?: string }): React.ReactElement => (
  <LineIcon strokeWidth={1.8} className={className}>
    <path d="m9.5 6 6 6-6 6" />
  </LineIcon>
);

/** The bookmarks bar's overflow, as Chrome's ». */
export const ChevronsIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.8}>
    <path d="m6 7 5 5-5 5M13 7l5 5-5 5" />
  </LineIcon>
);
