import { createBrowserRouter } from "react-router";
import { Dolls, Catalog } from "@/modules/pages/index";
// import { PatternPage } from "@/modules/pages/PatternPage";

export const router = createBrowserRouter(
  [
    { path: "/dolls", element: <Dolls /> },
    { path: "/catalog/:slug?/:dollSlug?", element: <Catalog /> },
    { path: "/patterns/:id", element: <Catalog /> }, // исправь
  ],
  { basename: "/barbie" },
);
