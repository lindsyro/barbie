import { createBrowserRouter } from "react-router";
import { Dolls, Catalog } from "@/modules/pages/index";

export const router = createBrowserRouter(
  [
    { path: "/dolls", element: <Dolls /> },
    { path: "/catalog", element: <Catalog /> },
  ],
  { basename: "/barbie" },
);
