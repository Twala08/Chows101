import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import DeliveryLocationPicker from '@/components/checkout/DeliveryLocationPicker';

export default function ProfileSetup() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [closestBranchId, setClosestBranchId] = useState<string>('Fourways');
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', delivery_address: '' });

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        email: profile.email || '',
        delivery_address: profile.delivery_address || '',
      });
      const loc = profile.delivery_location as { lat: number; lng: number } | null;
      if (loc) setUserLocation([loc.lat, loc.lng]);
    }
  }, [user, profile, navigate]);

  const handleSubmit = async () => {
    if (!user) return;
    if (!formData.name || !formData.phone || !formData.delivery_address) {
      toast.error('Please fill in all required fields'); return;
    }
    setIsSubmitting(true);

    const { error } = await supabase.from('profiles').update({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      delivery_address: formData.delivery_address,
      delivery_location: userLocation ? { lat: userLocation[0], lng: userLocation[1] } : null,
      assigned_branch: closestBranchId,
    }).eq('user_id', user.id);

    if (error) { toast.error('Failed to save profile'); console.error(error); }
    else { toast.success(`Profile saved! Nearest branch: CHOWZ ${closestBranchId}`); await refreshProfile(); }
    setIsSubmitting(false);
  };

  const handleInputChange = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-foreground mb-2">Your Profile</h1>
            <p className="text-muted-foreground">Update your delivery details</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="bg-card rounded-2xl p-6 border border-border space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Your Details</h3>
              <div><label className="text-sm text-muted-foreground mb-1 block">Full Name *</label><Input value={formData.name} onChange={e => handleInputChange('name', e.target.value)} placeholder="John Doe" className="bg-muted border-border text-foreground h-12" /></div>
              <div><label className="text-sm text-muted-foreground mb-1 block">Phone *</label><Input value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} placeholder="+27 123 456 7890" className="bg-muted border-border text-foreground h-12" /></div>
              <div><label className="text-sm text-muted-foreground mb-1 block">Email</label><Input value={formData.email} onChange={e => handleInputChange('email', e.target.value)} placeholder="john@example.com" type="email" className="bg-muted border-border text-foreground h-12" /></div>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12">
                {isSubmitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</> : <><Navigation className="w-5 h-5 mr-2" /> Save Profile</>}
              </Button>
            </div>
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="text-lg font-bold text-foreground mb-4">Delivery Location</h3>
              <DeliveryLocationPicker
                address={formData.delivery_address}
                onAddressChange={(val) => handleInputChange('delivery_address', val)}
                onLocationResolved={(coords, distances, closest) => {
                  setUserLocation(coords);
                  setClosestBranchId(closest);
                }}
                initialLocation={userLocation}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
