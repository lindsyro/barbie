import React, { useCallback, useState } from "react";
import type { MenuItem } from "../types.ts";
import { MenuTopItem } from "./MenuTopItem.tsx";
import { MobileCategories } from "./MobileCategories.tsx";

interface MobileMenuProps {
  items: MenuItem[];
  activeIds: ReadonlySet<string>;
  onClose?: () => void;
}

const noop = () => {};

/** Меню для drawer: аккордеон «пункт → категории → куклы» */
export const MobileMenu: React.FC<MobileMenuProps> = ({
  items,
  activeIds,
  onClose = noop,
}) => {
  // В одном списке id и пунктов первого уровня, и категорий (id не пересекаются)
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const toggle = useCallback((id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  return (
    <nav className="menu menu--drawer" aria-label="Основное меню">
      <ul className="menu__list">
        {items.map((item) => (
          <MenuTopItem
            key={item.id}
            item={item}
            isOpen={expandedIds.includes(item.id)}
            isActive={activeIds.has(item.id)}
            onToggle={toggle}
            onNavigate={onClose}
          >
            {item.children && (
              <MobileCategories
                categories={item.children}
                expandedIds={expandedIds}
                onToggle={toggle}
                onClose={onClose}
              />
            )}
          </MenuTopItem>
        ))}
      </ul>
    </nav>
  );
};
