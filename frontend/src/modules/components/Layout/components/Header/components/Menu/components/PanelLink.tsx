import type { FC, MouseEvent, ReactNode } from "react";
import { Link } from "react-router";

const EXTERNAL_URL_RE = /^(https?:)?\/\//;

export interface PanelLinkProps {
  href: string;
  className?: string;
  target?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}

/** Внутренние адреса — через <Link>, внешние и target="_blank" — обычный <a> в новой вкладке */
export const PanelLink: FC<PanelLinkProps> = ({
  href,
  className,
  target,
  onClick,
  children,
}) =>
  EXTERNAL_URL_RE.test(href) || target === "_blank" ? (
    <a
      href={href}
      className={className}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ) : (
    <Link to={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );

export default PanelLink;
