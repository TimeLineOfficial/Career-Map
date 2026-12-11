import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const JobsLanding = lazy(() => import("./pages/JobsLanding"));
const CareerByGoal = lazy(() => import("./pages/CareerByGoal"));
const CareerByInterest = lazy(() => import("./pages/CareerByInterest"));
const InteractiveCareerMap = lazy(() => import("./pages/InteractiveCareerMap"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const InstitutesDirectory = lazy(() => import("./pages/InstitutesDirectory"));
const InstituteCompare = lazy(() => import("./pages/InstituteCompare"));
const CommunityBlogs = lazy(() => import("./pages/CommunityBlogs"));
const StudentTools = lazy(() => import("./pages/StudentTools"));
const ExamsHub = lazy(() => import("./pages/ExamsHub"));
const CollegeRankPredictor = lazy(() => import("./pages/CollegeRankPredictor"));
const ScholarshipsHub = lazy(() => import("./pages/ScholarshipsHub"));
const StudentQAForum = lazy(() => import("./pages/StudentQAForum"));

const queryClient = new QueryClient();

function LegacyHashRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    if (window.location.hash && window.location.hash.startsWith("#/")) {
      const target = window.location.hash.slice(1);
      navigate(target, { replace: true });
    }
  }, [navigate]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const basename =
    typeof window !== "undefined" && window.location.pathname.startsWith("/Career-Map")
      ? "/Career-Map"
      : "/";

  useEffect(() => {
    // Defer non-critical startup utilities cleanly after first paint
    const runInit = () => {
      import("@/lib/data-service").then((m) => m.initializeCareerMapData());
      import("@/lib/performance-utils").then((m) => m.initializePerformanceOptimizations());
      import("@/lib/security-service").then((m) => {
        m.installPageUnloadSessionClearer();
        m.enableDevtoolsDeterrent();
      });
    };
    const timer = window.setTimeout(runInit, 50);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Router basename={basename}>
          <ScrollToTop />
          <LegacyHashRedirect />
          <Layout>
            <Suspense fallback={<div className="container py-12 text-center text-xs text-muted-foreground">Loading...</div>}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/institutes" element={<InstitutesDirectory />} />
                <Route path="/institutes/:citySlug" element={<InstitutesDirectory />} />
                <Route path="/schools" element={<InstitutesDirectory />} />
                <Route path="/schools/:citySlug" element={<InstitutesDirectory />} />
                <Route path="/colleges" element={<InstitutesDirectory />} />
                <Route path="/colleges/:citySlug" element={<InstitutesDirectory />} />
                <Route path="/institute/:id" element={<InstitutesDirectory />} />
                <Route path="/compare" element={<InstituteCompare />} />
                <Route path="/jobs" element={<JobsLanding />} />

                {/* Career paths sub-routes */}
                <Route path="/jobs/by-goal" element={<CareerByGoal />} />
                <Route path="/jobs/by-interest" element={<CareerByInterest />} />
                <Route path="/latest-jobs" element={<Navigate to="/jobs" replace />} />
                <Route path="/career-map" element={<InteractiveCareerMap />} />
                <Route path="/tools" element={<StudentTools />} />
                <Route path="/exams" element={<ExamsHub />} />
                <Route path="/predictor" element={<CollegeRankPredictor />} />
                <Route path="/scholarships" element={<ScholarshipsHub />} />
                <Route path="/qa" element={<StudentQAForum />} />

                {/* Community & Student Articles */}
                <Route path="/blogs" element={<CommunityBlogs />} />
                <Route path="/blogs/:slug" element={<CommunityBlogs />} />
                <Route path="/community" element={<Navigate to="/blogs" replace />} />

                {/* Clean redirects for removed business and vacancies routes */}
                <Route path="/business/*" element={<Navigate to="/institutes" replace />} />
                <Route path="/business" element={<Navigate to="/institutes" replace />} />
                <Route path="/vacancies/*" element={<Navigate to="/jobs" replace />} />
                <Route path="/vacancies" element={<Navigate to="/jobs" replace />} />
                <Route path="/jobs/vacancies" element={<Navigate to="/jobs" replace />} />

                {/* Admin route */}
                <Route path="/admin" element={<AdminDashboard />} />

                {/* Catch-all route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
