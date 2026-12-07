// import React, { useCallback, useEffect, useRef, useState } from "react";
// import { useLocation } from "react-router";
// import type { MenuItem } from "../types.ts";
// import { MegaPanel } from "./MegaPanel.tsx";
// import { MenuTopItem } from "./MenuTopItem.tsx";

// interface DesktopMenuProps {
//   items: MenuItem[];
//   activeIds: ReadonlySet<string>;
//   className?: string;
// }

// /** Горизонтальное меню с выпадающей панелью «категории → куклы» */
// export const DesktopMenu: React.FC<DesktopMenuProps> = ({
//   items,
//   activeIds,
//   className = "",
// }) => {
//   const menuRef = useRef<HTMLElement | null>(null);
//   const { pathname } = useLocation();
//   const [openId, setOpenId] = useState<string | null>(null);
//   const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

//   const closeAll = useCallback(() => {
//     setOpenId(null);
//     setActiveCategoryId(null);
//   }, []);

//   const toggle = useCallback((id: string) => {
//     setOpenId((prev) => (prev === id ? null : id));
//     setActiveCategoryId(null);
//   }, []);

//   // Закрываем панель при любой смене страницы (в том числе кнопкой «Назад»)
//   useEffect(() => {
//     closeAll();
//   }, [pathname, closeAll]);

//   // Слушатели нужны только пока панель открыта
//   useEffect(() => {
//     if (!openId) return;

//     const onMouseDown = (e: MouseEvent) => {
//       if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
//         closeAll();
//       }
//     };
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape") closeAll();
//     };

//     document.addEventListener("mousedown", onMouseDown);
//     document.addEventListener("keydown", onKeyDown);
//     return () => {
//       document.removeEventListener("mousedown", onMouseDown);
//       document.removeEventListener("keydown", onKeyDown);
//     };
//   }, [openId, closeAll]);

//   return (
//     <nav
//       ref={menuRef}
//       className={`menu menu--horizontal ${className}`}
//       aria-label="Основное меню"
//     >
//       <ul className="menu__list">
//         {items.map((item) => (
//           <MenuTopItem
//             key={item.id}
//             item={item}
//             isOpen={openId === item.id}
//             isActive={activeIds.has(item.id)}
//             onToggle={toggle}
//             onNavigate={closeAll}
//           >
//             {item.children && (
//               <MegaPanel
//                 categories={item.children}
//                 activeCategoryId={activeCategoryId}
//                 onSelectCategory={setActiveCategoryId}
//                 onClose={closeAll}
//               />
//             )}
//           </MenuTopItem>
//         ))}
//       </ul>
//     </nav>
//   );
// };
