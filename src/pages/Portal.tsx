import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Truck, Shield, ChevronRight } from 'lucide-react';
import chowzLogo from '@/assets/chowz-logo.jpeg';

const portalOptions = [
  {
    title: 'Fourways Kitchen',
    desc: 'Manage orders and kitchen operations for the Fourways branch',
    icon: ChefHat,
    to: '/auth?role=merchant&branch=fourways',
    color: 'bg-amber-500/10 text-amber-400',
  },
  {
    title: 'Rosebank Kitchen',
    desc: 'Manage orders and kitchen operations for the Rosebank branch',
    icon: ChefHat,
    to: '/auth?role=merchant&branch=rosebank',
    color: 'bg-orange-500/10 text-orange-400',
  },
  {
    title: 'Driver Portal',
    desc: 'View deliveries, manage routes, and track your earnings',
    icon: Truck,
    to: '/auth?role=driver',
    color: 'bg-blue-500/10 text-blue-400',
  },
  {
    title: 'Chowz Admin',
    desc: 'Consolidated dashboard, user management, and system overview',
    icon: Shield,
    to: '/auth?role=admin',
    color: 'bg-red-500/10 text-red-400',
  },
];

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function Portal() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.5 }} className="text-center mb-10">
          <img src={chowzLogo} alt="Chowz logo" className="w-20 h-20 rounded-2xl object-cover mx-auto mb-4 shadow-lg" />
          <h1 className="text-3xl font-black text-foreground">CHOWZ Portal</h1>
          <p className="text-muted-foreground mt-2">Select your portal to sign in</p>
        </motion.div>

        <div className="grid gap-4">
          {portalOptions.map((opt, i) => (
            <motion.div key={i} initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.4, delay: i * 0.1 }}>
              <Link
                to={opt.to}
                className="flex items-center gap-5 bg-card rounded-2xl border border-border p-6 hover:border-primary/30 transition-all group"
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${opt.color}`}>
                  <opt.icon className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{opt.title}</h3>
                  <p className="text-muted-foreground text-sm">{opt.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/" className="text-muted-foreground text-sm hover:text-foreground transition-colors">
            ← Back to Chowz Home
          </Link>
        </div>
      </div>
    </div>
  );
}
