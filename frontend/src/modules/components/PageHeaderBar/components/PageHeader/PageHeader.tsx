import { memo } from "react";
import "./pageHeader.css";

export interface PageHeaderProps {
  title: string;
}

export const PageHeader = memo(function PageHeader({ title }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1 className="page-header__title">{title}</h1>
      <div className="page-header__line" />
    </div>
  );
});