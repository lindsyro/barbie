// import { AppProviders } from "@/context/index.ts";
// import { Layout } from "@/components/index.ts";
// import { AppRouter } from "@/router/index.ts";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "@/api/queryClient";
import { RouterProvider } from "react-router";
import { router } from "./router.tsx";
import "./App.css";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      <RouterProvider router={router} />
    </QueryClientProvider>
    // <AppProviders>
    //   <Layout>
    //     <AppRouter />
    //   </Layout>
    // </AppProviders>
  );
}
