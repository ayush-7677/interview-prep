import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import LandingPage from "./pages/LandingPage.jsx";
import FullPageLoader from "./components/Spinner.jsx";
import { useUser } from "./context/UserContext.jsx";

const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const InterviewPrep = lazy(() => import("./pages/InterviewPrep.jsx"));

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useUser();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/" replace />;

  return children;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const App = () => {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview-prep/:sessionId"
            element={
              <ProtectedRoute>
                <InterviewPrep />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: "12px",
            background: "#0f172a",
            color: "#f8fafc",
            fontSize: "14px",
            padding: "12px 16px",
            boxShadow: "0 20px 40px -16px rgba(15, 23, 42, 0.45)",
          },
          success: { iconTheme: { primary: "#34d399", secondary: "#0f172a" } },
          error: { iconTheme: { primary: "#fb7185", secondary: "#0f172a" } },
        }}
      />
    </>
  );
};

export default App;
