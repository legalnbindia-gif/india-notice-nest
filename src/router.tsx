import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Preload a route as soon as the user hovers/focuses its link, and keep
    // preloaded loader data briefly fresh so the navigation renders instantly.
    defaultPreload: "intent",
    defaultPreloadStaleTime: 10_000,
    // Cross-fade between pages in browsers that support View Transitions.
    defaultViewTransition: true,
  });

  return router;
};
