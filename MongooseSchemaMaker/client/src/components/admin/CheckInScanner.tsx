import { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Camera, CameraOff } from 'lucide-react';

interface CheckInScannerProps {
  onScan: (ticketCode: string) => Promise<{ success: boolean; message: string }>;
}

export function CheckInScanner({ onScan }: CheckInScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [lastResult, setLastResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;

    if (isScanning) {
      scanner = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        async (decodedText) => {
          const result = await onScan(decodedText);
          setLastResult(result);
          
          setTimeout(() => {
            setLastResult(null);
          }, 3000);
        },
        (error) => {
          // Ignore scanning errors - they happen constantly
        }
      );
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(console.error);
      }
    };
  }, [isScanning, onScan]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>QR Code Scanner</CardTitle>
        <CardDescription>Scan attendee tickets to check them in</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <Button
            onClick={() => setIsScanning(!isScanning)}
            variant={isScanning ? 'destructive' : 'default'}
            data-testid="button-toggle-scanner"
          >
            {isScanning ? (
              <>
                <CameraOff className="h-4 w-4 mr-2" />
                Stop Scanner
              </>
            ) : (
              <>
                <Camera className="h-4 w-4 mr-2" />
                Start Scanner
              </>
            )}
          </Button>
        </div>

        {isScanning && (
          <div className="bg-muted/30 rounded-md p-4">
            <div id="qr-reader" data-testid="qr-scanner" />
          </div>
        )}

        {lastResult && (
          <div
            className={`flex items-center gap-3 p-4 rounded-md ${
              lastResult.success ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-destructive/10 text-destructive'
            }`}
            data-testid="scan-result"
          >
            {lastResult.success ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <XCircle className="h-5 w-5" />
            )}
            <p className="font-medium">{lastResult.message}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
