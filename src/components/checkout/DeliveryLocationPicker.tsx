import { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RESTAURANTS = [
  { id: 'Fourways', name: 'CHOWZ Fourways', coordinates: [-26.0178, 28.0091] as [number, number], address: 'Fourways, Johannesburg' },
  { id: 'Rosebank', name: 'CHOWZ Rosebank', coordinates: [-26.1468, 28.0428] as [number, number], address: 'Rosebank, Johannesburg' },
];

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface BranchDistance {
  id: string;
  name: string;
  distance: number;
  address: string;
}

interface DeliveryLocationPickerProps {
  address: string;
  onAddressChange: (address: string) => void;
  onLocationResolved: (coords: [number, number], distances: BranchDistance[], closestBranchId: string) => void;
  onDistanceCleared?: () => void;
  initialLocation?: [number, number] | null;
  selectedBranch?: string;
  compact?: boolean;
}

export default function DeliveryLocationPicker({
  address,
  onAddressChange,
  onLocationResolved,
  onDistanceCleared,
  initialLocation,
  selectedBranch,
  compact = false,
}: DeliveryLocationPickerProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(initialLocation ?? null);
  const [branchDistances, setBranchDistances] = useState<BranchDistance[]>([]);
  const [resolvedAddress, setResolvedAddress] = useState<string>(address);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const userCircleRef = useRef<L.Circle | null>(null);

  const updateDistances = (coords: [number, number]) => {
    const distances = RESTAURANTS.map(r => ({
      id: r.id,
      name: r.name,
      address: r.address,
      distance: calculateDistance(coords[0], coords[1], r.coordinates[0], r.coordinates[1]),
    }));
    distances.sort((a, b) => a.distance - b.distance);
    setBranchDistances(distances);
    onLocationResolved(coords, distances, distances[0].id);
  };

  // Clear distance when user changes the address text
  useEffect(() => {
    if (address !== resolvedAddress && resolvedAddress !== '') {
      onDistanceCleared?.();
      // Auto-geocode after 1.5s of no typing
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (address.trim().length > 5) {
        debounceRef.current = setTimeout(() => {
          geocodeAddressInternal(address);
        }, 1500);
      }
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [address]);

  // Init with existing location
  useEffect(() => {
    if (initialLocation) {
      setUserLocation(initialLocation);
      updateDistances(initialLocation);
    }
  }, []);

  // Map setup
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-26.082, 28.028],
      zoom: 11,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    RESTAURANTS.forEach((restaurant) => {
      const marker = L.marker(restaurant.coordinates).addTo(map);
      marker.bindPopup(`<p style="font-weight:bold">${restaurant.name}</p><p style="font-size:11px">${restaurant.address}</p>`);
      if (selectedBranch === restaurant.id) marker.openPopup();
    });

    mapRef.current = map;

    return () => {
      userMarkerRef.current = null;
      userCircleRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update user marker on map
  useEffect(() => {
    if (!mapRef.current) return;

    if (!userLocation) {
      if (userMarkerRef.current) { mapRef.current.removeLayer(userMarkerRef.current); userMarkerRef.current = null; }
      if (userCircleRef.current) { mapRef.current.removeLayer(userCircleRef.current); userCircleRef.current = null; }
      return;
    }

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(userLocation).addTo(mapRef.current).bindPopup('<p style="font-weight:bold">Your Location</p>');
    } else {
      userMarkerRef.current.setLatLng(userLocation);
    }

    if (!userCircleRef.current) {
      userCircleRef.current = L.circle(userLocation, {
        radius: 500,
        color: 'hsl(var(--primary))',
        fillColor: 'hsl(var(--primary))',
        fillOpacity: 0.1,
      }).addTo(mapRef.current);
    } else {
      userCircleRef.current.setLatLng(userLocation);
    }

    mapRef.current.flyTo(userLocation, 12);
  }, [userLocation]);

  const geocodeAddressInternal = async (addr: string) => {
    if (!addr.trim()) return;
    setIsLocating(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr + ', Johannesburg, South Africa')}`);
      const data = await response.json();
      if (data?.length > 0) {
        const coords: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setUserLocation(coords);
        setResolvedAddress(addr);
        updateDistances(coords);
      } else {
        toast.error('Could not find that address');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      toast.error('Geocoding failed');
    }
    setIsLocating(false);
  };

  const geocodeAddress = async () => {
    if (!address.trim()) { toast.error('Enter a delivery address first'); return; }
    await geocodeAddressInternal(address);
  };

  const mapHeight = compact ? 'h-[250px]' : 'h-[400px]';

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-muted-foreground mb-1 block">Delivery Address *</label>
        <Textarea
          value={address}
          onChange={e => onAddressChange(e.target.value)}
          placeholder="123 Main Street, Sandton"
          className="bg-muted border-border text-foreground min-h-[80px]"
        />
        <Button
          type="button"
          variant="outline"
          onClick={geocodeAddress}
          disabled={isLocating}
          className="mt-2 w-full h-10 text-sm font-semibold"
        >
          {isLocating
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Locating...</>
            : <><MapPin className="w-4 h-4 mr-2" /> Calculate Distance to Branches</>}
        </Button>
      </div>

      {branchDistances.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
          {branchDistances.map((b, i) => (
            <div
              key={b.id}
              className={`flex items-center justify-between p-3 rounded-xl border ${
                (selectedBranch ? b.id === selectedBranch : i === 0)
                  ? 'bg-primary/10 border-primary/30'
                  : 'bg-muted border-border'
              }`}
            >
              <div>
                <p className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                  {i === 0 && (
                    <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full font-bold">
                      CLOSEST
                    </span>
                  )}
                  {b.name}
                </p>
                <p className="text-xs text-muted-foreground">{b.address}</p>
              </div>
              <span className={`text-sm font-bold ${(selectedBranch ? b.id === selectedBranch : i === 0) ? 'text-primary' : 'text-muted-foreground'}`}>
                {b.distance.toFixed(1)} km
              </span>
            </div>
          ))}
        </motion.div>
      )}

      <div className={`${mapHeight} rounded-xl overflow-hidden border border-border`}>
        <div ref={mapContainerRef} className="h-full w-full" />
      </div>
    </div>
  );
}
