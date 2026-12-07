import React from "react";
import { getItemId } from "../menuUtils.ts";
import { PanelLink } from "./PanelLink.tsx";
import type { MenuItem } from "@shared/types/menu";

export interface MobileCategoriesProps {
  categories: MenuItem[];
  expandedIds: string[];
  onToggle: (id: string, e: React.MouseEvent) => void;
  onClose: () => void;
}

export const MobileCategories: React.FC<MobileCategoriesProps> = ({
  categories,
  expandedIds,
  onToggle,
  onClose,
}) => {
  return (
    <ul className="mobile-cats">
      {categories.map((cat) => {
        const catId = getItemId(cat);
        const hasKids = Boolean(cat.children?.length);
        const isOpen = expandedIds.includes(catId);
        return (
          <li key={catId} className="mobile-cats__item">
            {hasKids ? (
              <button
                type="button"
                className={`mobile-cats__btn ${isOpen ? "mobile-cats__btn--open" : ""}`}
                onClick={(e) => onToggle(catId, e)}
              >
                <span>{cat.label}</span>
                <span
                  className={`mobile-cats__toggle ${isOpen ? "mobile-cats__toggle--open" : ""}`}
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>
            ) : (
              <PanelLink
                href={cat.href}
                className="mobile-cats__btn"
                onClick={onClose}
              >
                <span>{cat.label}</span>
              </PanelLink>
            )}
            {hasKids && isOpen && cat.children && (
              <ul className="mobile-cats__sub">
                {cat.children.map((sub) => {
                  const subId = getItemId(sub);
                  const isAllLink = subId.endsWith("-all");
                  const dollCount =
                    cat.children?.filter((s) => !getItemId(s).endsWith("-all"))
                      .length ?? 0;

                  return (
                    <li
                      key={subId}
                      className={isAllLink ? "mobile-cats__sub-item--all" : ""}
                    >
                      <PanelLink
                        href={sub.href}
                        className={`mobile-cats__sub-link ${isAllLink ? "mobile-cats__sub-link--all" : ""}`}
                        onClick={onClose}
                      >
                        <span>{sub.label}</span>
                        {isAllLink && (
                          <span className="mega__right-count">{dollCount}</span>
                        )}
                      </PanelLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default MobileCategories;
