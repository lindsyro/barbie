import { createBrowserRouter, Outlet } from "react-router";
import { Dolls, Catalog, Wishlist, Cart } from "@/modules/pages/index";
import { Layout } from "@/modules/components/Layout";

// import { PatternPage } from "@/modules/pages/PatternPage";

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
        { path: "/patterns/:id", element: <Catalog /> }, // исправь
        { path: "/wishlist", element: <Wishlist /> },
        { path: "/cart", element: <Cart /> },
      ],
    },
  ],
  {
    basename: "/barbie",
  },
);
