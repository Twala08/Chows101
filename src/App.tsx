import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { BranchProvider } from "@/contexts/BranchContext";
import Navbar from "@/components/layout/Navbar";

import Landing from "./pages/Landing";
import Portal from "./pages/Portal";
import Index from "./pages/Index";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import OrderTracking from "./pages/OrderTracking";
import OrderHistory from "./pages/OrderHistory";
import ProfileSetup from "./pages/ProfileSetup";
import DriverPortal from "./pages/DriverPortal";
import MerchantDashboard from "./pages/MerchantDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Auth from "./pages/Auth";
import DriverSignup from "./pages/DriverSignup";
import ProductManagement from "./pages/ProductManagement";
import UserManagement from "./pages/UserManagement";
import QRCodes from "./pages/QRCodes";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Pages where navbar should NOT show
const NO_NAVBAR_ROUTES = ['/', '/portal', '/auth'];

function AppContent() {
  const location = useLocation();
  const showNavbar = !NO_NAVBAR_ROUTES.includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/portal" element={<Portal />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/menu" element={<Index />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/track" element={<OrderTracking />} />
        <Route path="/orders" element={<OrderHistory />} />
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route path="/driver" element={<DriverPortal />} />
        <Route path="/drive" element={<DriverSignup />} />
        <Route path="/kitchen/fourways" element={<MerchantDashboard branch="Fourways" />} />
        <Route path="/kitchen/rosebank" element={<MerchantDashboard branch="Rosebank" />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<ProductManagement />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/qr" element={<QRCodes />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <BranchProvider>
          <CartProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </CartProvider>
        </BranchProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
