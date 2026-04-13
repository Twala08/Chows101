import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ChefHat, Truck, Shield, ShoppingCart, Package, User, ClipboardList } from 'lucide-react';
import { useState } from 'react';

const demoRoutes = [
  { to: '/menu', label: 'Menu', icon: ShoppingCart },
  { to: '/cart', label: 'Cart', icon: Package },
  { to: '/orders', label: 'Order History', icon: ClipboardList },
  { to: '/track', label: 'Track Order', icon: Eye },
  { to: '/kitchen/fourways', label: 'Fourways Kitchen', icon: ChefHat },
  { to: '/kitchen/rosebank', label: 'Rosebank Kitchen', icon: ChefHat },
  { to: '/driver', label: 'Driver Portal', icon: Truck },
  { to: '/admin', label: 'Admin Dashboard', icon: Shield },
  { to: '/admin/products', label: 'Product Management', icon: Package },
  { to: '/admin/users', label: 'User Management', icon: User },
  { to: '/profile-setup', label: 'Profile Setup', icon: User },
  { to: '/drive', label: 'Driver Signup', icon: Truck },
];

export default function DemoBanner() {
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  // Don't show on landing or portal
  if (location.pathname === '/' || location.pathname === '/portal') return null;

  return (
    <div className="bg-primary/10 border-b border-primary/20">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary text-xs font-semibold">
            <Eye className="w-3.5 h-3.5" />
            <span>DEMO MODE — Viewing with sample data</span>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-primary/80 hover:text-primary font-medium transition-colors"
          >
            {expanded ? 'Hide Pages ▲' : 'Explore All Pages ▼'}
          </button>
        </div>
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 pt-2 pb-1">
                {demoRoutes.map(route => (
                  <Link
                    key={route.to}
                    to={route.to}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                      location.pathname === route.to
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-primary/10 text-primary hover:bg-primary/20'
                    }`}
                  >
                    <route.icon className="w-3 h-3" />
                    {route.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
