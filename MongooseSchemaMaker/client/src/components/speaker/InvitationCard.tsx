import { type Session, type Event } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface InvitationCardProps {
  session: Session;
  event: Event;
  onAccept: () => void;
  onDecline: () => void;
  isPending?: boolean;
}

export function InvitationCard({ session, event, onAccept, onDecline, isPending }: InvitationCardProps) {
  const sessionTime = new Date(session.time);

  return (
    <Card data-testid={`card-invitation-${session._id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold">{session.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">at {event.title}</p>
          </div>
          <Badge variant="secondary">Pending</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{format(sessionTime, 'PPP')}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0" />
            <span>{format(sessionTime, 'p')}</span>
          </div>
          {session.room && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{session.room}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            onClick={onAccept}
            disabled={isPending}
            className="flex-1"
            data-testid={`button-accept-${session._id}`}
          >
            Accept
          </Button>
          <Button
            onClick={onDecline}
            disabled={isPending}
            variant="outline"
            className="flex-1"
            data-testid={`button-decline-${session._id}`}
          >
            Decline
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
