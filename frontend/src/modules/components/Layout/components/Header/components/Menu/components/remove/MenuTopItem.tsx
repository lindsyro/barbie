// import React from "react";
// import { ChevronDownIcon } from "@/modules/components/icons/index.ts";
// import { PanelLink } from "./PanelLink.tsx";
// import type { MenuItem } from "@shared/types/menu";

// interface MenuTopItemProps {
//   item: MenuItem;
//   isOpen: boolean;
//   isActive: boolean;
//   onToggle: (id: string) => void;
//   onNavigate: () => void;
//   /** Содержимое выпадающей панели; монтируется только когда пункт открыт */
//   children?: React.ReactNode;
// }

// /** Пункт первого уровня: общий для горизонтального меню и мобильного drawer */
// export const MenuTopItem: React.FC<MenuTopItemProps> = ({
//   item,
//   isOpen,
//   isActive,
//   onToggle,
//   onNavigate,
//   children,
// }) => {
//   const hasChildren = Boolean(item.children?.length);
//   const panelId = `menu-panel-${item.id}`;

//   const className = [
//     "menu__item",
//     hasChildren && "menu__item--has-children",
//     isOpen && "menu__item--open",
//     isActive && "menu__item--active",
//   ]
//     .filter(Boolean)
//     .join(" ");

//   const handleLinkClick = (e: React.MouseEvent) => {
//     if (hasChildren) {
//       // Клик по названию раскрывает подменю, а не уводит со страницы
//       e.preventDefault();
//       onToggle(item.id);
//     } else {
//       onNavigate();
//     }
//   };

//   return (
//     <li className={className}>
//       <div className="menu__link-wrapper">
//         <PanelLink
//           href={item.href}
//           target={item.target}
//           className="menu__link"
//           onClick={handleLinkClick}
//         >
//           <span className="menu__label">{item.label}</span>
//           {item.badge && <span className="menu__badge">{item.badge}</span>}
//         </PanelLink>

//         {hasChildren && (
//           <button
//             type="button"
//             className="menu__toggle"
//             aria-expanded={isOpen}
//             aria-controls={panelId}
//             aria-label={`${isOpen ? "Свернуть" : "Развернуть"}: ${item.label}`}
//             onClick={() => onToggle(item.id)}
//           >
//             <span
//               className={`menu__toggle-chevron ${isOpen ? "menu__toggle-chevron--open" : ""}`}
//             >
//               <ChevronDownIcon className="menu__chevron" />
//             </span>
//           </button>
//         )}
//       </div>

//       {hasChildren && isOpen && (
//         <div id={panelId} className="menu__panel menu__panel--visible">
//           {children}
//         </div>
//       )}
//     </li>
//   );
// };
