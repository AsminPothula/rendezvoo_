import { useQuery, useMutation } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { type Event, type Registration, type InsertRegistration } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, Users, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Link, useLocation } from 'wouter';
import { useState } from 'react';

export default function EventDetailsPage() {
  const [, params] = useRoute('/events/:id');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTicketType, setSelectedTicketType] = useState('');

  const { data: event, isLoading } = useQuery<Event>({
    queryKey: ['/api/events', params?.id],
    enabled: !!params?.id,
  });

  const { data: myRegistrations = [] } = useQuery<Registration[]>({
    queryKey: ['/api/registrations/my'],
  });

  const isRegistered = myRegistrations.some(r => r.event === params?.id);

  const registerMutation = useMutation({
    mutationFn: async (data: InsertRegistration) => {
      return await apiRequest('POST', '/api/registrations', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/registrations/my'] });
      toast({
        title: 'Registration successful!',
        description: 'Check your tickets tab to view your QR code.',
      });
      setLocation('/attendee/dashboard#tickets');
    },
    onError: (error: Error) => {
      toast({
        title: 'Registration failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleRegister = () => {
    if (!event || !params?.id) return;
    
    const ticketType = selectedTicketType || event.ticketTypes[0]?.name || 'General';
    
    registerMutation.mutate({
      event: params.id,
      user: '', // Will be set by backend
      ticketType,
      status: 'registered',
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">Event not found</p>
            <Link href="/attendee/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const eventDate = new Date(event.date);
  const isPast = eventDate < new Date();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Link href="/attendee/dashboard">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-3xl font-semibold mb-2">{event.title}</CardTitle>
              <CardDescription className="text-base">{event.description}</CardDescription>
            </div>
            {!event.isPublished && (
              <Badge variant="secondary">Draft</Badge>
            )}
            {isPast && (
              <Badge variant="secondary">Past Event</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-base">
              <Calendar className="h-5 w-5 text-muted-foreground shrink-0" />
              <span>{format(eventDate, 'PPPP')} at {format(eventDate, 'p')}</span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-3 text-base">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0" />
                <span>{event.venue}</span>
              </div>
            )}
            {event.capacity && (
              <div className="flex items-center gap-3 text-base">
                <Users className="h-5 w-5 text-muted-foreground shrink-0" />
                <span>{event.capacity} total spots</span>
              </div>
            )}
          </div>

          {event.ticketTypes.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Ticket Options</h3>
              <div className="space-y-2">
                {event.ticketTypes.map((ticket, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 rounded-md border"
                  >
                    <div>
                      <p className="font-medium">{ticket.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {ticket.price === 0 ? 'Free' : `$${ticket.price}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isPast && !isRegistered && event.ticketTypes.length > 1 && (
            <div>
              <label className="text-sm font-medium mb-2 block">Select Ticket Type</label>
              <Select value={selectedTicketType} onValueChange={setSelectedTicketType}>
                <SelectTrigger data-testid="select-ticketType">
                  <SelectValue placeholder="Choose a ticket type" />
                </SelectTrigger>
                <SelectContent>
                  {event.ticketTypes.map((ticket, idx) => (
                    <SelectItem key={idx} value={ticket.name}>
                      {ticket.name} - {ticket.price === 0 ? 'Free' : `$${ticket.price}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {!isPast && (
            <Button
              onClick={handleRegister}
              disabled={isRegistered || registerMutation.isPending || (event.ticketTypes.length > 1 && !selectedTicketType)}
              className="w-full"
              size="lg"
              data-testid="button-register"
            >
              {registerMutation.isPending ? 'Registering...' : isRegistered ? 'Already Registered' : 'Register for Event'}
            </Button>
          )}

          {isRegistered && (
            <div className="text-center p-4 bg-primary/10 rounded-md">
              <p className="text-sm font-medium">You're registered for this event!</p>
                <Link href="/attendee/dashboard#tickets">
                <Button variant="ghost" className="mt-2">View Your Ticket</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
