import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { OrgProvider } from "@/lib/org-context";
import { MedicineProvider } from "@/lib/medicine-context";
import Navbar from "@/components/Navbar";
import LandingPage from "@/components/LandingPage";
import LoginPage from "@/components/LoginPage";
import DonorDashboard from "@/components/DonorDashboard";
import RecipientDashboard from "@/components/RecipientDashboard";
import CoordinatorDashboard from "@/components/CoordinatorDashboard";
import PendingVerification from "@/components/PendingVerification";
import BrowseSurplus from "@/components/BrowseSurplus";
import TrackOrder from "@/components/TrackOrder";
import ImpactDashboard from "@/components/ImpactDashboard";
import NotFound from "./pages/NotFound";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { isLoggedIn, role, isVerified } = useAuth();
  
  if (!isLoggedIn) return <Navigate to="/login" />;
  
  if (role !== "coordinator" && !isVerified) {
    return <Navigate to="/pending-verification" />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <OrgProvider>
      <MedicineProvider>
        <AuthProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Navbar />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/browse" element={<BrowseSurplus />} />
              <Route path="/track" element={<TrackOrder />} />
              <Route path="/impact" element={<ImpactDashboard />} />

              {/* Protected Routes */}
              <Route path="/pending-verification" element={<PendingVerification />} />
              <Route path="/dashboard/donor" element={<ProtectedRoute allowedRoles={["donor"]}><DonorDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/recipient" element={<ProtectedRoute allowedRoles={["recipient"]}><RecipientDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/coordinator" element={<ProtectedRoute allowedRoles={["coordinator"]}><CoordinatorDashboard /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
      </MedicineProvider>
    </OrgProvider>
  </QueryClientProvider>
);

export default App;
