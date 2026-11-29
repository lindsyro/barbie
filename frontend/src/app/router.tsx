import { createBrowserRouter } from "react-router";
import { Dolls } from "@/modules/pages/index";

export const router = createBrowserRouter(
  [{ path: "/dolls", element: <Dolls /> }],
  { basename: "/barbie" },
);
