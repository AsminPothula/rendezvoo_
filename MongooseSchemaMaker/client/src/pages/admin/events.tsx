import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { type Event, type InsertEvent } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EventForm } from '@/components/admin/EventForm';
import { Plus, Calendar, Users, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { useState } from 'react';

export default function AdminEventsPage() {
  const { toast } = useToast();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ['/api/admin/events'],
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: InsertEvent) => {
      return await apiRequest('POST', '/api/events', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      toast({
        title: 'Event created',
        description: 'Your event has been created successfully.',
      });
      setShowCreateForm(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return await apiRequest('DELETE', `/api/events/${eventId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      toast({
        title: 'Event deleted',
        description: 'The event has been removed.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  if (showCreateForm) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setShowCreateForm(false)} data-testid="button-cancel-create">
            ← Back to Events
          </Button>
        </div>
        <EventForm
          onSubmit={(data) => createEventMutation.mutate(data as InsertEvent)}
          isPending={createEventMutation.isPending}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold mb-2">My Events</h1>
          <p className="text-muted-foreground">Manage your events and sessions</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)} data-testid="button-create-event">
          <Plus className="h-4 w-4 mr-2" />
          Create Event
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">You haven't created any events yet</p>
            <Button onClick={() => setShowCreateForm(true)}>Create Your First Event</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event._id} data-testid={`card-event-${event._id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold line-clamp-2">{event.title}</CardTitle>
                  </div>
                  <div className="flex flex-col gap-1">
                    {!event.isPublished && <Badge variant="secondary">Draft</Badge>}
                    {event.isAcceptingSpeakers && <Badge variant="outline">Accepting Speakers</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span>{format(new Date(event.date), 'PPP')}</span>
                  </div>
                  {event.capacity && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4 shrink-0" />
                      <span>{event.capacity} capacity</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link href={`/admin/events/${event._id}`}>
                    <Button variant="outline" className="w-full" size="sm" data-testid={`button-manage-${event._id}`}>
                      <Settings className="h-4 w-4 mr-2" />
                      Manage
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="w-full"
                    size="sm"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this event?')) {
                        deleteEventMutation.mutate(event._id);
                      }
                    }}
                    data-testid={`button-delete-${event._id}`}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
