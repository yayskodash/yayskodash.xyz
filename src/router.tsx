import { lazy, Suspense } from "react";
import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "./routes/layout";
import { NotFound } from "./routes/not-found";
import { getWritingPost } from "./lib/writing";

const Home = lazy(() =>
  import("./routes/home").then((m) => ({ default: m.Home })),
);
const More = lazy(() =>
  import("./routes/more").then((m) => ({ default: m.More })),
);
const Scrollbars = lazy(() =>
  import("./routes/scrollbars").then((m) => ({ default: m.Scrollbars })),
);

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      {
        path: "/",
        element: (
          <SuspenseWrapper>
            <Home />
          </SuspenseWrapper>
        ),
      },
      {
        path: "/more",
        element: (
          <SuspenseWrapper>
            <More />
          </SuspenseWrapper>
        ),
      },
      {
        // Bare /writing isn't a page — bounce it to /more (where the writing
        // list lives). The loader redirects before anything renders.
        path: "/writing",
        loader: () => redirect("/more"),
      },
      {
        // The post itself renders as a full-screen overlay from the Layout
        // (see WritingOverlay); this route only needs to match the URL so the
        // Layout stays mounted underneath and doesn't fall through to NotFound.
        // A slug with no post (a removed one, a typo) is a 404, not an empty
        // page.
        path: "/writing/:slug",
        loader: ({ params }) => {
          if (!getWritingPost(params.slug ?? "")) {
            throw new Response("Not Found", { status: 404 });
          }
          return null;
        },
        element: null,
      },
    ],
  },
  {
    // A standalone piece — outside Layout, so none of the site chrome.
    path: "/scrollbars",
    element: (
      <SuspenseWrapper>
        <Scrollbars />
      </SuspenseWrapper>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
