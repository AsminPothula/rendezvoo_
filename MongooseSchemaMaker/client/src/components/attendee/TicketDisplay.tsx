import { type Registration, type Event } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Calendar, MapPin, Ticket } from 'lucide-react';
import { format } from 'date-fns';

interface TicketDisplayProps {
  registration: Registration;
  event: Event;
}

export function TicketDisplay({ registration, event }: TicketDisplayProps) {
  const eventDate = new Date(event.date);

  const handleDownload = () => {
    const container = document.getElementById('qr-code');
    const canvas = container?.querySelector('canvas') as HTMLCanvasElement | null;
    if (canvas && typeof canvas.toDataURL === 'function') {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `ticket-${registration.ticketCode}.png`;
      link.click();
      return;
    }

    // Fallback: if canvas isn't available (unexpected), try to serialize SVG to PNG
    const svg = container?.querySelector('svg') as SVGSVGElement | null;
    if (svg) {
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svg);
      const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = img.width || 200;
        off.height = img.height || 200;
        const ctx = off.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const png = off.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = png;
          link.download = `ticket-${registration.ticketCode}.png`;
          link.click();
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  };

  return (
    <Card className="max-w-md mx-auto" data-testid="card-ticket">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold">Your Ticket</CardTitle>
          {registration.status === 'checked-in' && (
            <Badge variant="default">Checked In</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">{event.title}</h3>
            <div className="space-y-2 mt-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>{format(eventDate, 'PPP')} at {format(eventDate, 'p')}</span>
              </div>
              {event.venue && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{event.venue}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Ticket className="h-4 w-4 shrink-0" />
                <span>{registration.ticketType}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 py-6 bg-muted/30 rounded-md">
            <div id="qr-code">
              <QRCodeCanvas
                value={registration.ticketCode}
                size={200}
                level="H"
                data-testid="qr-code"
              />
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">Ticket Code</p>
              <p className="font-mono text-base font-semibold" data-testid="text-ticketCode">
                {registration.ticketCode}
              </p>
            </div>
          </div>

          <Button
            onClick={handleDownload}
            variant="outline"
            className="w-full"
            data-testid="button-download"
          >
            <Download className="h-4 w-4 mr-2" />
            Download QR Code
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
