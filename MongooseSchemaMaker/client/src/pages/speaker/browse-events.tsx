import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { type Event, type InsertApplication } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EventCard } from '@/components/attendee/EventCard';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function BrowseEventsPage() {
  const { toast } = useToast();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [pitch, setPitch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ['/api/events/accepting-speakers'],
  });

  const applyMutation = useMutation({
    mutationFn: async (data: InsertApplication) => {
      return await apiRequest('POST', '/api/applications', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/speaker/applications'] });
      toast({
        title: 'Application submitted',
        description: 'The event organizer will review your application.',
      });
      setDialogOpen(false);
      setPitch('');
      setSelectedEvent(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleApply = (event: Event) => {
    setSelectedEvent(event);
    setDialogOpen(true);
  };

  const submitApplication = () => {
    if (!selectedEvent) return;

    applyMutation.mutate({
      event: selectedEvent._id,
      speaker: '', // Will be set by backend
      pitch,
      status: 'pending',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Link href="/speaker/dashboard">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">Events Accepting Speakers</h1>
        <p className="text-muted-foreground">Apply to speak at events that match your expertise</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : events.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">No events are currently accepting speaker applications</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event._id} className="flex flex-col" data-testid={`card-event-${event._id}`}>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">{event.title}</CardTitle>
                <CardDescription className="line-clamp-3">{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <Button
                  onClick={() => handleApply(event)}
                  className="w-full mt-auto"
                  data-testid={`button-apply-${event._id}`}
                >
                  Apply to Speak
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to Speak</DialogTitle>
            <DialogDescription>
              Tell the event organizer why you'd like to speak at {selectedEvent?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Your Pitch (Optional)</label>
              <Textarea
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Share your speaking ideas, relevant experience, or what you'd like to talk about..."
                rows={5}
                data-testid="input-pitch"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                onClick={submitApplication}
                disabled={applyMutation.isPending}
                data-testid="button-submit-application"
              >
                {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
