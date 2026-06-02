import { AppLayout } from "@/components/layout/AppLayout";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import { lazy, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const Home = lazy(() => import("@/pages/home"));
const Gallery = lazy(() => import("@/pages/gallery"));
const DesignDetail = lazy(() => import("@/pages/gallery/[id]"));
const Consultation = lazy(() => import("@/pages/consultation"));
const BlogIndex = lazy(() => import("@/pages/blog"));
const BlogPost = lazy(() => import("@/pages/blog/[id]"));
const Wishlist = lazy(() => import("@/pages/wishlist"));
const Compare = lazy(() => import("@/pages/compare"));
const AdminDashboard = lazy(() => import("@/pages/admin"));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="space-y-4 w-full max-w-md px-8">
        <Skeleton className="h-8 w-3/4 mx-auto rounded-sm" />
        <Skeleton className="h-4 w-1/2 mx-auto rounded-sm" />
        <Skeleton className="h-64 w-full rounded-sm mt-8" />
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/gallery" component={Gallery} />
        <Route path="/gallery/:id" component={DesignDetail} />
        <Route path="/consultation" component={Consultation} />
        <Route path="/blog" component={BlogIndex} />
        <Route path="/blog/:id" component={BlogPost} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/compare" component={Compare} />
        <Route path="/admin" component={AdminDashboard} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppLayout>
              <Router />
            </AppLayout>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  );
}

export default App;
