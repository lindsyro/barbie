import React from "react";
import type { IconProps } from "./types.ts";

export const VkIcon: React.FC<IconProps> = ({
  size = 18,
  width,
  height,
  ...props
}) => (
  <svg
    width={width ?? size}
    height={height ?? size}
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M15.07 2H8.93C4.16 2 2 4.16 2 8.93v6.14C2 19.84 4.16 22 8.93 22h6.14c4.77 0 6.93-2.16 6.93-6.93V8.93C22 4.16 19.84 2 15.07 2zm3.38 13.91h-1.63c-.62 0-.81-.49-1.92-1.6-.97-.94-1.4-1.06-1.64-1.06-.34 0-.43.1-.43.57v1.54c0 .4-.13.55-1.18.55-1.74 0-3.66-1.06-5.02-3.03-2.05-2.88-2.61-5.06-2.61-5.51 0-.25.1-.48.57-.48h1.63c.42 0 .58.19.74.64.81 2.37 2.18 4.45 2.74 4.45.21 0 .31-.1.31-.64V9.82c-.06-1.15-.67-1.25-.67-1.66 0-.2.17-.4.43-.4h2.7c.36 0 .49.19.49.62v3.38c0 .36.16.49.27.49.21 0 .39-.13.78-.52 1.22-1.37 2.08-3.48 2.08-3.48.11-.25.32-.49.74-.49h1.63c.51 0 .62.26.51.62-.22.99-2.3 3.93-2.3 3.93-.18.3-.25.43 0 .77.18.25.77.75 1.16 1.21 1.05 1.14 1.48 1.67 1.48 1.67.29.38.16.58-.33.58z" />
  </svg>
);

export const CommunityIcon: React.FC<IconProps> = ({
  size = 18,
  width,
  height,
  strokeWidth = 2,
  ...props
}) => (
  <svg
    width={width ?? size}
    height={height ?? size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    {...props}
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
  </svg>
);

export const WhatsAppIcon: React.FC<IconProps> = ({
  size = 18,
  width,
  height,
  strokeWidth = 2,
  ...props
}) => (
  <svg
    width={width ?? size}
    height={height ?? size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

export const YoutubeIcon: React.FC<IconProps> = ({
  size = 18,
  width,
  height,
  ...props
}) => (
  <svg
    width={width ?? size}
    height={height ?? size}
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86a1 1 0 0 0-1.5.86z" />
  </svg>
);
