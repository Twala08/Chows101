import { motion } from 'framer-motion';
import { QrCode, UtensilsCrossed, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useRef } from 'react';

const PUBLISHED_URL = 'https://chows-rebuild-charm.lovable.app';

function QRCodeCanvas({ url, size = 200 }: { url: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use a QR code API to generate the image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&format=png&margin=8`;
    img.onload = () => {
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);
    };
  }, [url, size]);

  return <canvas ref={canvasRef} width={size} height={size} className="rounded-xl" />;
}

export default function QRCodes() {
  const menuUrl = `${PUBLISHED_URL}/menu`;
  const portalUrl = `${PUBLISHED_URL}/portal`;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <QrCode className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-black text-foreground">QR Codes</h1>
          </div>
          <p className="text-muted-foreground">Print or share these QR codes for quick access</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Menu QR */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="text-center">
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <UtensilsCrossed className="w-7 h-7 text-primary" />
                </div>
                <CardTitle>Customer Menu</CardTitle>
                <CardDescription>Scan to view the Chowz menu and place an order</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <div className="bg-background border border-border rounded-2xl p-4">
                  <QRCodeCanvas url={menuUrl} size={220} />
                </div>
                <p className="text-xs text-muted-foreground break-all font-mono">{menuUrl}</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Portal QR */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="text-center">
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <Shield className="w-7 h-7 text-primary" />
                </div>
                <CardTitle>Staff Portal</CardTitle>
                <CardDescription>Scan to access kitchen, driver, or admin portals</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <div className="bg-background border border-border rounded-2xl p-4">
                  <QRCodeCanvas url={portalUrl} size={220} />
                </div>
                <p className="text-xs text-muted-foreground break-all font-mono">{portalUrl}</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
