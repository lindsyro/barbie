import React from "react";
import type { IconProps } from "./types.ts";

export const UserIcon: React.FC<IconProps> = ({
  size = 24,
  width,
  height,
  strokeWidth = 2,
  ...props
}) => {
  return (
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
      <circle cx="12" cy="6" r="4" />
      <path d="M3 21v-1.5C3 15.8 7 13.5 12 13.5s9 2.3 9 6V21Z" />
    </svg>
  );
};

export default UserIcon;
