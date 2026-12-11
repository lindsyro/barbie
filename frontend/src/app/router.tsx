import { createBrowserRouter, Outlet } from "react-router";
import {
  Dolls,
  Catalog,
  Wishlist,
  Cart,
  PatternPage,
  Account,
} from "@/modules/pages/index";
import { Layout } from "@/modules/components/Layout";

function RootLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { path: "/dolls", element: <Dolls /> },
        { path: "/catalog/:slug?/:dollSlug?", element: <Catalog /> },
        { path: "/patterns/:id", element: <PatternPage /> },
        { path: "/wishlist", element: <Wishlist /> },
        { path: "/cart", element: <Cart /> },
        { path: "/account", element: <Account /> },
      ],
    },
  ],
  {
    basename: "/barbie",
  },
);
