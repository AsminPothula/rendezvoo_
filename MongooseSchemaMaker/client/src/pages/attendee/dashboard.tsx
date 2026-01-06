import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { type Event, type Registration } from '@shared/schema';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EventCard } from '@/components/attendee/EventCard';
import { TicketDisplay } from '@/components/attendee/TicketDisplay';
import { Calendar, Ticket, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

export default function AttendeeDashboard() {
  const { toast } = useToast();

  const { data: upcomingEvents = [], isLoading: loadingUpcoming } = useQuery<Event[]>({
    queryKey: ['/api/events/upcoming'],
  });

  const { data: pastEvents = [], isLoading: loadingPast } = useQuery<Event[]>({
    queryKey: ['/api/events/past'],
  });

  const { data: myRegistrations = [], isLoading: loadingRegistrations } = useQuery<Array<Registration & { event: Event }>>({
    queryKey: ['/api/registrations/my'],
  });

  const isLoading = loadingUpcoming || loadingPast || loadingRegistrations;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">My Dashboard</h1>
        <p className="text-muted-foreground">Manage your event registrations and tickets</p>
      </div>

      <Tabs defaultValue="my-events" className="space-y-6">
        <TabsList>
          <TabsTrigger value="my-events" data-testid="tab-my-events">
            <Calendar className="h-4 w-4 mr-2" />
            My Events
          </TabsTrigger>
          <TabsTrigger value="tickets" data-testid="tab-tickets">
            <Ticket className="h-4 w-4 mr-2" />
            Tickets
          </TabsTrigger>
          <TabsTrigger value="browse" data-testid="tab-browse">
            <History className="h-4 w-4 mr-2" />
            Browse Events
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Events you've registered for</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : myRegistrations.filter(r => new Date(r.event.date) >= new Date()).length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven't registered for any upcoming events</p>
                  <Link href="#browse">
                    <Button variant="outline">Browse Events</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {myRegistrations
                    .filter(r => new Date(r.event.date) >= new Date())
                    .map((reg) => (
                      <EventCard
                        key={reg._id}
                        event={reg.event}
                        isRegistered
                        showActions={false}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Past Events</CardTitle>
              <CardDescription>Events you've attended</CardDescription>
            </CardHeader>
            <CardContent>
              {myRegistrations.filter(r => new Date(r.event.date) < new Date()).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No past events
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {myRegistrations
                    .filter(r => new Date(r.event.date) < new Date())
                    .map((reg) => (
                      <EventCard
                        key={reg._id}
                        event={reg.event}
                        showActions={false}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tickets">
          {myRegistrations.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground mb-4">No tickets yet</p>
                <Link href="#browse">
                  <Button variant="outline">Browse Events</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {myRegistrations.map((reg) => (
                <TicketDisplay key={reg._id} registration={reg} event={reg.event} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="browse">
          <Card>
            <CardHeader>
              <CardTitle>Available Events</CardTitle>
              <CardDescription>Discover and register for upcoming events</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No upcoming events available
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingEvents.map((event) => (
                    <Link key={event._id} href={`/events/${event._id}`}>
                      <EventCard event={event} showActions={false} />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
