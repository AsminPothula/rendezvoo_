import { type Event } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users } from 'lucide-react';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
  onRegister?: () => void;
  isRegistered?: boolean;
  showActions?: boolean;
}

export function EventCard({ event, onRegister, isRegistered, showActions = true }: EventCardProps) {
  const eventDate = new Date(event.date);
  const isPast = eventDate < new Date();

  return (
    <Card className="h-full flex flex-col" data-testid={`card-event-${event._id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold line-clamp-2">{event.title}</CardTitle>
            <CardDescription className="line-clamp-2 mt-2">{event.description}</CardDescription>
          </div>
          {!event.isPublished && (
            <Badge variant="secondary" className="shrink-0">Draft</Badge>
          )}
          {isPast && (
            <Badge variant="secondary" className="shrink-0">Past</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{format(eventDate, 'PPP')} at {format(eventDate, 'p')}</span>
          </div>
          {event.venue && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="line-clamp-1">{event.venue}</span>
            </div>
          )}
          {event.capacity && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4 shrink-0" />
              <span>{event.capacity} spots</span>
            </div>
          )}
        </div>

        {event.ticketTypes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {event.ticketTypes.map((ticket, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                {ticket.name} - ${ticket.price === 0 ? 'Free' : ticket.price}
              </Badge>
            ))}
          </div>
        )}

        {showActions && !isPast && (
          <Button
            onClick={onRegister}
            disabled={isRegistered}
            className="w-full mt-auto"
            data-testid={`button-register-${event._id}`}
          >
            {isRegistered ? 'Already Registered' : 'Register for Event'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
