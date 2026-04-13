import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, Upload, FileCheck, Loader2, Car, Shield, Phone, User, Mail, FileText, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function DriverSignup() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    vehicle_type: 'car',
    vehicle_make: '',
    vehicle_model: '',
    vehicle_year: '',
    vehicle_color: '',
    vehicle_registration: '',
    license_number: '',
    notes: '',
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl p-8 border border-border text-center max-w-md">
          <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">Sign in to Apply</h2>
          <p className="text-muted-foreground text-sm mb-4">You need an account to apply as a driver.</p>
          <Button onClick={() => navigate('/auth')} className="bg-primary hover:bg-primary/90 text-primary-foreground">Sign In / Sign Up</Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-2xl p-8 border border-border text-center max-w-md">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Application Submitted!</h2>
          <p className="text-muted-foreground text-sm mb-6">We'll review your application and get back to you soon. You'll be notified when your application is approved.</p>
          <Button onClick={() => navigate('/')} className="bg-primary hover:bg-primary/90 text-primary-foreground">Back to Menu</Button>
        </motion.div>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File must be under 5MB'); return; }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or PDF'); return;
    }
    setLicenseFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => setLicensePreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setLicensePreview(null);
    }
  };

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.license_number || !form.vehicle_registration) {
      toast.error('Please fill in all required fields'); return;
    }
    if (!licenseFile) { toast.error('Please upload your driver\'s license'); return; }

    setSubmitting(true);
    try {
      // Upload license
      const ext = licenseFile.name.split('.').pop();
      const filePath = `${user.id}/license-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('driver-documents')
        .upload(filePath, licenseFile);
      if (uploadError) throw uploadError;

      // Submit application
      const { error } = await supabase.from('driver_applications').insert({
        user_id: user.id,
        name: form.name,
        email: form.email,
        phone: form.phone,
        vehicle_type: form.vehicle_type,
        vehicle_make: form.vehicle_make,
        vehicle_model: form.vehicle_model,
        vehicle_year: form.vehicle_year,
        vehicle_color: form.vehicle_color,
        vehicle_registration: form.vehicle_registration,
        license_number: form.license_number,
        license_url: filePath,
        notes: form.notes || null,
      } as any);
      if (error) throw error;

      setSubmitted(true);
      toast.success('Application submitted!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-black text-foreground">Become a CHOWZ Driver</h1>
            <p className="text-muted-foreground mt-2">Earn money delivering food in Johannesburg</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Details */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" /> Personal Details
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Full Name *</label>
                  <Input value={form.name} onChange={e => update('name', e.target.value)} placeholder="John Smith" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Phone Number *</label>
                  <Input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+27 123 456 7890" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                  <Input value={form.email} onChange={e => update('email', e.target.value)} placeholder="john@example.com" type="email" className="bg-muted border-border text-foreground h-12" />
                </div>
              </div>
            </div>

            {/* Vehicle Details */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Car className="w-5 h-5 text-primary" /> Vehicle Details
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Vehicle Type *</label>
                  <Select value={form.vehicle_type} onValueChange={v => update('vehicle_type', v)}>
                    <SelectTrigger className="bg-muted border-border text-foreground h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="car">Car</SelectItem>
                      <SelectItem value="motorcycle">Motorcycle</SelectItem>
                      <SelectItem value="scooter">Scooter</SelectItem>
                      <SelectItem value="bicycle">Bicycle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Registration Number *</label>
                  <Input value={form.vehicle_registration} onChange={e => update('vehicle_registration', e.target.value)} placeholder="GP 123-456" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Make</label>
                  <Input value={form.vehicle_make} onChange={e => update('vehicle_make', e.target.value)} placeholder="Toyota" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Model</label>
                  <Input value={form.vehicle_model} onChange={e => update('vehicle_model', e.target.value)} placeholder="Corolla" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Year</label>
                  <Input value={form.vehicle_year} onChange={e => update('vehicle_year', e.target.value)} placeholder="2020" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Color</label>
                  <Input value={form.vehicle_color} onChange={e => update('vehicle_color', e.target.value)} placeholder="White" className="bg-muted border-border text-foreground h-12" />
                </div>
              </div>
            </div>

            {/* License */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" /> Driver's License
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">License Number *</label>
                  <Input value={form.license_number} onChange={e => update('license_number', e.target.value)} placeholder="License number" className="bg-muted border-border text-foreground h-12" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Upload License *</label>
                  <label className="flex items-center justify-center gap-2 h-12 bg-muted border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
                    {licenseFile ? (
                      <span className="text-foreground text-sm flex items-center gap-2"><FileCheck className="w-4 h-4 text-green-400" />{licenseFile.name}</span>
                    ) : (
                      <span className="text-muted-foreground text-sm flex items-center gap-2"><Upload className="w-4 h-4" />JPG, PNG or PDF (max 5MB)</span>
                    )}
                    <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleFileChange} />
                  </label>
                </div>
              </div>
              {licensePreview && (
                <div className="mt-4">
                  <img src={licensePreview} alt="License preview" className="max-h-48 rounded-xl border border-border object-contain" />
                </div>
              )}
            </div>

            {/* Additional notes */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> Additional Info
              </h2>
              <Textarea value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Any additional information you'd like us to know (experience, availability, etc.)" className="bg-muted border-border text-foreground min-h-[100px]" />
            </div>

            {/* Submit */}
            <Button type="submit" disabled={submitting} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-14 text-lg rounded-2xl">
              {submitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting...</> : <><Truck className="w-5 h-5 mr-2" /> Submit Application</>}
            </Button>

            <p className="text-center text-muted-foreground text-xs">
              By submitting, you agree to our terms and conditions. We'll review your application within 24-48 hours.
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
