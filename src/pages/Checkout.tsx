import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, CreditCard, Clock, Loader2, Store, Truck, UtensilsCrossed, AlertTriangle, ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useBranch } from '@/contexts/BranchContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { CancellationDisclaimer, ReturnDisclaimer, DeliveryRangeDisclaimer } from '@/components/order/Disclaimers';
import DeliveryLocationPicker, { type BranchDistance } from '@/components/checkout/DeliveryLocationPicker';

const RATE_PER_10KM = 25;

function getTieredDeliveryFee(distanceKm: number): number {
  const tiers = Math.ceil(distanceKm / 10);
  return Math.max(1, tiers) * RATE_PER_10KM;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart, subtotal } = useCart();
  const { user, profile } = useAuth();
  const { selectedBranch, setSelectedBranch, branches } = useBranch();

  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [branchDistances, setBranchDistances] = useState<BranchDistance[]>([]);
  const [allergyNotes, setAllergyNotes] = useState('');
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [formData, setFormData] = useState({
    customer_name: '', customer_phone: '', customer_email: '', delivery_address: '', notes: '',
  });

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (profile) {
      setFormData(prev => ({
        ...prev,
        customer_name: profile.name || prev.customer_name,
        customer_phone: profile.phone || prev.customer_phone,
        customer_email: profile.email || prev.customer_email,
        delivery_address: profile.delivery_address || prev.delivery_address,
      }));
      const loc = profile.delivery_location as { lat: number; lng: number } | null;
      if (loc) setUserCoords([loc.lat, loc.lng]);
    }
  }, [user, profile]);

  // Recalculate distance for selected branch when branch changes in step 2
  useEffect(() => {
    if (step === 2 && branchDistances.length > 0) {
      const selected = branchDistances.find(d => d.id === selectedBranch);
      if (selected) setDistanceKm(selected.distance);
    }
  }, [selectedBranch, branchDistances, step]);

  const deliveryFee = orderType === 'delivery'
    ? (distanceKm != null ? getTieredDeliveryFee(distanceKm) : RATE_PER_10KM)
    : 0;
  const total = subtotal + deliveryFee;

  const handleInputChange = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleNextStep = () => {
    if (orderType === 'pickup') {
      setStep(2);
      return;
    }
    if (!formData.delivery_address.trim()) {
      toast.error('Please enter a delivery address');
      return;
    }
    if (distanceKm == null) {
      toast.error('Please calculate your delivery distance first');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!user) { navigate('/auth'); return; }
    if (!formData.customer_name || !formData.customer_phone) {
      toast.error('Please fill in all required fields'); return;
    }
    setIsSubmitting(true);
    const { data, error } = await supabase.from('orders').insert({
      user_id: user.id,
      customer_name: formData.customer_name,
      customer_email: formData.customer_email || user.email || '',
      customer_phone: formData.customer_phone,
      delivery_address: orderType === 'delivery' ? formData.delivery_address : `Pickup at ${selectedBranch}`,
      items: cart.map(i => ({ product_id: i.product_id, product_name: i.product_name, variant_label: i.variant_label, price: i.price, quantity: i.quantity, include_cutlery: i.include_cutlery || false })),
      subtotal,
      delivery_fee: deliveryFee,
      total,
      notes: formData.notes || null,
      branch: selectedBranch,
      payment_status: 'paid',
      delivery_type: orderType,
      allergy_notes: allergyNotes.trim() || null,
    }).select().single();

    if (error) { toast.error('Failed to place order'); console.error(error); setIsSubmitting(false); return; }
    navigate('/order-success', { state: { orderId: data.id, total } });
  };

  if (cart.length === 0) { navigate('/cart'); return null; }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
            <MapPin className="w-4 h-4" /> 1. Delivery
          </div>
          <div className="h-px flex-1 bg-border" />
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
            <CreditCard className="w-4 h-4" /> 2. Confirm & Pay
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h1 className="text-3xl font-black text-foreground mb-6">Where should we deliver?</h1>

              {/* Order Type */}
              <div className="bg-card rounded-2xl p-6 border border-border mb-6">
                <h3 className="text-lg font-bold text-foreground mb-4">How would you like your order?</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setOrderType('delivery')}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      orderType === 'delivery'
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-muted text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    <Truck className={`w-8 h-8 ${orderType === 'delivery' ? 'text-primary' : ''}`} />
                    <span className="font-bold text-sm">Delivery</span>
                    <span className="text-xs">To your door</span>
                  </button>
                  <button
                    onClick={() => setOrderType('pickup')}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                      orderType === 'pickup'
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-muted text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    <Store className={`w-8 h-8 ${orderType === 'pickup' ? 'text-primary' : ''}`} />
                    <span className="font-bold text-sm">Pick Up</span>
                    <span className="text-xs">Collect in store</span>
                  </button>
                </div>
              </div>

              {orderType === 'delivery' ? (
                <div className="bg-card rounded-2xl p-6 border border-border mb-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" /> Your Delivery Address
                  </h3>
                  <DeliveryLocationPicker
                    address={formData.delivery_address}
                    onAddressChange={(val) => {
                      handleInputChange('delivery_address', val);
                      // Reset distance when address changes so user must recalculate
                      setDistanceKm(null);
                      setBranchDistances([]);
                    }}
                    onLocationResolved={(coords, distances, closestId) => {
                      setUserCoords(coords);
                      setBranchDistances(distances);
                      setSelectedBranch(closestId);
                      const selected = distances.find(d => d.id === closestId);
                      setDistanceKm(selected?.distance ?? distances[0].distance);
                    }}
                    initialLocation={userCoords}
                    selectedBranch={selectedBranch}
                    compact
                  />

                  {distanceKm != null && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-primary/10 border border-primary/30 rounded-xl p-4 space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-foreground font-semibold">Delivery fee ({distanceKm.toFixed(1)} km)</span>
                        <span className="text-primary font-bold">R {deliveryFee.toFixed(2)}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">R{RATE_PER_10KM} per 10 km from store</p>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="bg-card rounded-2xl p-6 border border-border mb-6">
                  <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Store className="w-5 h-5 text-primary" /> Select Pickup Branch
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {branches.map(branch => (
                      <button
                        key={branch}
                        onClick={() => setSelectedBranch(branch)}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                          selectedBranch === branch
                            ? 'border-primary bg-primary/10 text-foreground'
                            : 'border-border bg-muted text-muted-foreground hover:border-primary/50'
                        }`}
                      >
                        <Store className={`w-6 h-6 ${selectedBranch === branch ? 'text-primary' : ''}`} />
                        <span className="font-bold text-sm">CHOWZ {branch}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={handleNextStep}
                disabled={orderType === 'delivery' && distanceKm == null}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-14 text-lg"
              >
                Next <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              {orderType === 'delivery' && distanceKm == null && (
                <p className="text-xs text-muted-foreground text-center mt-3">
                  Enter your address and calculate distance to continue
                </p>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
              <button onClick={() => setStep(1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to delivery details
              </button>
              <h1 className="text-3xl font-black text-foreground mb-6">Confirm Your Order</h1>

              <div className="grid md:grid-cols-5 gap-8">
                <div className="md:col-span-3 space-y-6">
                  {/* Delivery/Pickup summary */}
                  <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
                    {orderType === 'delivery' ? (
                      <div className="flex items-start gap-3">
                        <Truck className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Delivering to</p>
                          <p className="text-sm text-muted-foreground">{formData.delivery_address}</p>
                          <p className="text-xs text-primary mt-1">
                            {distanceKm?.toFixed(1)} km from CHOWZ {selectedBranch} · R {deliveryFee.toFixed(2)} delivery
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <Store className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Pickup from CHOWZ {selectedBranch}</p>
                          <p className="text-sm text-muted-foreground">We'll notify you when your order is ready</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Branch selector - delivery users can switch branch */}
                  {orderType === 'delivery' && branchDistances.length > 0 && (
                    <div className="bg-card rounded-2xl p-6 border border-border">
                      <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                        <Store className="w-5 h-5 text-primary" /> Order From
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3">Choose a different branch if needed — delivery fee updates automatically</p>
                      <div className="grid grid-cols-2 gap-3">
                        {branchDistances.map(b => (
                          <button
                            key={b.id}
                            onClick={() => setSelectedBranch(b.id)}
                            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                              selectedBranch === b.id
                                ? 'border-primary bg-primary/10 text-foreground'
                                : 'border-border bg-muted text-muted-foreground hover:border-primary/50'
                            }`}
                          >
                            <Store className={`w-5 h-5 ${selectedBranch === b.id ? 'text-primary' : ''}`} />
                            <span className="font-bold text-sm">CHOWZ {b.id}</span>
                            <span className="text-xs">{b.distance.toFixed(1)} km · R {getTieredDeliveryFee(b.distance).toFixed(0)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Personal details */}
                  <div className="bg-card rounded-2xl p-6 border border-border">
                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Your Details</h3>
                    <div className="space-y-4">
                      <div><label className="text-sm text-muted-foreground mb-1 block">Full Name *</label><Input value={formData.customer_name} onChange={e => handleInputChange('customer_name', e.target.value)} placeholder="John Doe" className="bg-muted border-border text-foreground h-12" /></div>
                      <div><label className="text-sm text-muted-foreground mb-1 block">Phone *</label><Input value={formData.customer_phone} onChange={e => handleInputChange('customer_phone', e.target.value)} placeholder="+27 123 456 7890" className="bg-muted border-border text-foreground h-12" /></div>
                      <div><label className="text-sm text-muted-foreground mb-1 block">Email</label><Input value={formData.customer_email} onChange={e => handleInputChange('customer_email', e.target.value)} placeholder="john@example.com" type="email" className="bg-muted border-border text-foreground h-12" /></div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="bg-card rounded-2xl p-6 border border-border">
                    <h3 className="text-lg font-bold text-foreground mb-4">Special Instructions</h3>
                    <Textarea value={formData.notes} onChange={e => handleInputChange('notes', e.target.value)} placeholder="Gate code, landmarks, preferences..." className="bg-muted border-border text-foreground min-h-[80px]" />
                  </div>

                  {/* Allergy Notes */}
                  <div className="bg-card rounded-2xl p-6 border border-border">
                    <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-primary" /> Allergy Information
                    </h3>
                    <Textarea
                      value={allergyNotes}
                      onChange={e => setAllergyNotes(e.target.value)}
                      placeholder="List any food allergies or dietary restrictions..."
                      className="bg-muted border-border text-foreground min-h-[80px]"
                      maxLength={500}
                    />
                    <p className="text-[10px] text-muted-foreground mt-2">We take allergies seriously. Please inform us of any dietary requirements.</p>
                  </div>

                  {/* Cutlery summary */}
                  {cart.some(i => i.include_cutlery) && (
                    <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 flex items-center gap-3">
                      <UtensilsCrossed className="w-5 h-5 text-primary" />
                      <p className="text-sm text-foreground">
                        Cutlery included for: {cart.filter(i => i.include_cutlery).map(i => i.product_name).join(', ')}
                      </p>
                    </div>
                  )}

                  <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 flex items-center gap-3">
                    <Clock className="w-6 h-6 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">{orderType === 'delivery' ? 'Estimated Delivery' : 'Estimated Prep Time'}</p>
                      <p className="text-muted-foreground text-sm">{orderType === 'delivery' ? '45-60 minutes' : '20-30 minutes'}</p>
                    </div>
                  </div>

                  <CancellationDisclaimer />
                  <ReturnDisclaimer />
                  {orderType === 'delivery' && <DeliveryRangeDisclaimer />}
                </div>

                {/* Order Summary sidebar */}
                <div className="md:col-span-2">
                  <div className="bg-card rounded-2xl p-6 border border-border sticky top-24">
                    <h3 className="text-lg font-bold text-foreground mb-4">Order Summary</h3>
                    <p className="text-xs text-muted-foreground mb-3">Ordering from CHOWZ {selectedBranch}</p>
                    <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                    {cart.map((item, idx) => {
                        const extrasTotal = (item.extras || []).reduce((s, e) => s + e.price, 0);
                        const lineTotal = (item.price + extrasTotal) * item.quantity;
                        return (
                          <div key={`${item.product_id}-${item.variant_label}-${idx}`} className="text-sm space-y-0.5">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                {item.quantity}x {item.product_name}
                                {item.include_cutlery && <UtensilsCrossed className="w-3 h-3 inline ml-1 text-primary" />}
                              </span>
                              <span className="text-foreground">R{lineTotal.toFixed(2)}</span>
                            </div>
                            {item.variant_label && (
                              <p className="text-[10px] text-muted-foreground pl-4">{item.variant_label}</p>
                            )}
                            {item.extras && item.extras.length > 0 && (
                              <div className="pl-4 flex flex-wrap gap-1">
                                {item.extras.map(e => (
                                  <span key={e.name} className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                                    +{e.name} (R{e.price})
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="h-px bg-border my-4" />
                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>R {subtotal.toFixed(2)}</span></div>
                      {orderType === 'delivery' ? (
                        <div className="flex justify-between text-muted-foreground">
                          <span>Delivery <span className="text-xs">({distanceKm?.toFixed(1)}km)</span></span>
                          <span>R {deliveryFee.toFixed(2)}</span>
                        </div>
                      ) : (
                        <div className="flex justify-between text-primary font-medium"><span>Pickup</span><span>FREE</span></div>
                      )}
                      <div className="h-px bg-border" />
                      <div className="flex justify-between text-xl font-bold text-foreground"><span>Total</span><span>R {total.toFixed(2)}</span></div>
                    </div>
                    <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-14 text-lg">
                      {isSubmitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</> : <><CreditCard className="w-5 h-5 mr-2" /> Place Order • R {total.toFixed(2)}</>}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
