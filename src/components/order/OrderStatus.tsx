import { motion } from 'framer-motion';
import { Check, Clock, ChefHat, PackageCheck, Truck, PartyPopper } from 'lucide-react';

const STATUSES = [
  { label: 'Received', icon: Clock },
  { label: 'Preparing', icon: ChefHat },
  { label: 'Ready for Pickup', icon: PackageCheck },
  { label: 'In Transit', icon: Truck },
  { label: 'Delivered', icon: PartyPopper },
];

interface OrderStatusProps {
  currentStatus: string;
}

export default function OrderStatus({ currentStatus }: OrderStatusProps) {
  const currentIndex = STATUSES.findIndex(s => s.label === currentStatus);

  return (
    <div className="flex items-center justify-between">
      {STATUSES.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isPending = index > currentIndex;
        const Icon = status.icon;

        return (
          <div key={status.label} className="flex flex-col items-center flex-1">
            <div className="flex items-center w-full">
              {index > 0 && (
                <motion.div
                  className="flex-1 h-0.5 origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: 1,
                    backgroundColor: index <= currentIndex
                      ? 'hsl(var(--primary))'
                      : 'hsl(var(--muted))',
                  }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                />
              )}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 20,
                  delay: index * 0.15,
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 relative ${
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {/* Active pulse ring */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-primary"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                {isCompleted ? (
                  <motion.div
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', delay: index * 0.15 + 0.2 }}
                  >
                    <Check className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    animate={isActive ? { rotate: [0, -10, 10, 0] } : {}}
                    transition={isActive ? { duration: 1.5, repeat: Infinity, repeatDelay: 2 } : {}}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.div>
                )}
              </motion.div>
              {index < STATUSES.length - 1 && (
                <motion.div
                  className="flex-1 h-0.5 origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: 1,
                    backgroundColor: index < currentIndex
                      ? 'hsl(var(--primary))'
                      : 'hsl(var(--muted))',
                  }}
                  transition={{ duration: 0.5, delay: index * 0.15 + 0.1 }}
                />
              )}
            </div>
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 + 0.3 }}
              className={`text-[10px] mt-2 text-center font-medium ${
                isCompleted || isActive ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              {status.label}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
}
