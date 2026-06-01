import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { defaultAuthContext } from "./lib/router-context";
import { routeTree } from "./routeTree.gen";

export const queryClient = new QueryClient();

export const router = createRouter({
  routeTree,
  context: {
    queryClient,
    ...defaultAuthContext,
  },
  scrollRestoration: true,
  defaultPreloadStaleTime: 0,
});

export type AppRouter = typeof router;
