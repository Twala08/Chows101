import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, LogOut, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import chowzLogo from '@/assets/chowz-logo.jpeg';

export default function Navbar() {
  const { cartCount } = useCart();
  const { user, hasRole, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    const staffRoutes = ['/kitchen', '/driver', '/admin'];
    const isStaffPage = staffRoutes.some(r => location.pathname.startsWith(r));
    navigate(isStaffPage ? '/portal' : '/', { replace: true });
  };

  const isCustomer = hasRole('customer');
  const isDriver = hasRole('driver');
  const isMerchant = hasRole('merchant');
  const isAdmin = hasRole('admin');

  const isOnKitchenRoute = location.pathname.startsWith('/kitchen');
  const isOnDriverRoute = location.pathname.startsWith('/driver');

  const isOnAdminRoute = location.pathname.startsWith('/admin');

  const links = (isDriver && !isAdmin) || isOnDriverRoute ? [
    { to: '/driver', label: 'Available Orders', show: true },
  ] : isOnKitchenRoute ? [
    { to: '/profile-setup', label: 'Profile', show: !!user },
  ].filter(l => l.show) : isOnAdminRoute || isAdmin ? [
    { to: '/admin', label: 'Dashboard', show: true },
    { to: '/admin/products', label: 'Products', show: true },
    { to: '/admin/users', label: 'Users', show: true },
    { to: '/admin/qr', label: 'QR Codes', show: true },
    { to: '/menu', label: 'Menu', show: true },
    { to: '/profile-setup', label: 'Profile', show: !!user },
  ].filter(l => l.show) : [
    { to: '/menu', label: 'Menu', show: true },
    { to: '/cart', label: 'Cart', show: true },
    { to: '/orders', label: 'My Orders', show: !!user && (isCustomer || isAdmin) },
    { to: '/track', label: 'Track Order', show: !!user && (isCustomer || isAdmin) },
    { to: '/profile-setup', label: 'Profile', show: !!user },
  ].filter(l => l.show);

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={chowzLogo} alt="Chowz logo" className="w-10 h-10 rounded-lg object-cover" />
          <span className="text-xl font-black text-foreground tracking-tight">CHOWZ</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map(link => (
            <Link key={link.to} to={link.to} className={`text-sm font-medium transition-colors ${location.pathname === link.to ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <button onClick={handleSignOut} className="p-2 text-muted-foreground hover:text-foreground" title="Sign Out">
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <Link to="/auth" className="p-2 text-muted-foreground hover:text-foreground" title="Sign In">
              <User className="w-5 h-5" />
            </Link>
          )}
          <Link to="/cart" className="relative p-2">
            <ShoppingCart className="w-5 h-5 text-foreground" />
            {cartCount > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </motion.span>
            )}
          </Link>
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden border-t border-border overflow-hidden">
            <div className="px-4 py-4 space-y-3">
              {links.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className={`block text-sm font-medium py-2 ${location.pathname === link.to ? 'text-primary' : 'text-muted-foreground'}`}>
                  {link.label}
                </Link>
              ))}
              {!user && (
                <Link to="/auth" onClick={() => setMenuOpen(false)} className="block text-sm font-medium py-2 text-primary">Sign In</Link>
              )}
              {user && (
                <button onClick={() => { handleSignOut(); setMenuOpen(false); }} className="block text-sm font-medium py-2 text-muted-foreground">Sign Out</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
