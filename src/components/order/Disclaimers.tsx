import { AlertTriangle, Clock, Ban, MapPin } from 'lucide-react';

export function CancellationDisclaimer() {
  return (
    <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start gap-3">
      <Ban className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-foreground text-sm">Cancellation Policy</p>
        <p className="text-muted-foreground text-xs mt-1">
          Order cancellations will incur a <span className="text-destructive font-bold">50% charge</span> of the order total. 
          Cancelled orders remain available for in-store pickup.
        </p>
      </div>
    </div>
  );
}

export function ReturnDisclaimer() {
  return (
    <div className="bg-muted rounded-xl p-4 flex items-start gap-3">
      <Clock className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-foreground text-sm">Return Policy</p>
        <p className="text-muted-foreground text-xs mt-1">
          Food returns must be initiated within <span className="text-foreground font-bold">1 hour</span> of delivery. 
          After this window, returns will not be accepted.
        </p>
      </div>
    </div>
  );
}

export function DeliveryRangeDisclaimer() {
  return (
    <div className="bg-muted rounded-xl p-4 flex items-start gap-3">
      <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-foreground text-sm">Delivery Range</p>
        <p className="text-muted-foreground text-xs mt-1">
          Deliveries beyond <span className="text-foreground font-bold">30km</span> from the store may incur 
          additional surcharges. Contact the store for delivery to remote locations.
        </p>
      </div>
    </div>
  );
}

export function AllDisclaimers() {
  return (
    <div className="space-y-3">
      <CancellationDisclaimer />
      <ReturnDisclaimer />
      <DeliveryRangeDisclaimer />
    </div>
  );
}
