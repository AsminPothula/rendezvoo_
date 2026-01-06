import { useQuery, useMutation } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { type Event, type Session, type Application, type Registration, type User, type InsertSession } from '@shared/schema';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EventForm } from '@/components/admin/EventForm';
import { SessionForm } from '@/components/admin/SessionForm';
import { SpeakerAssignmentDialog } from '@/components/admin/SpeakerAssignmentDialog';
import { CheckInScanner } from '@/components/admin/CheckInScanner';
import { ArrowLeft, Plus, UserPlus, Search, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { useState } from 'react';
import { format } from 'date-fns';

export default function AdminEventDetailsPage() {
  const [, params] = useRoute('/admin/events/:id');
  const { toast } = useToast();
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showSpeakerDialog, setShowSpeakerDialog] = useState(false);
  const [sessionForSpeaker, setSessionForSpeaker] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingEvent, setEditingEvent] = useState(false);

  const { data: event } = useQuery<Event>({
    queryKey: ['/api/events', params?.id],
    enabled: !!params?.id,
  });

  const { data: sessions = [] } = useQuery<Array<Session & { speakerDetails?: User }>>({
    queryKey: ['/api/events', params?.id, 'sessions'],
    enabled: !!params?.id,
  });

  const { data: applications = [] } = useQuery<Array<Application & { speakerDetails: User }>>({
    queryKey: ['/api/events', params?.id, 'applications'],
    enabled: !!params?.id,
  });

  const { data: registrations = [] } = useQuery<Array<Registration & { userDetails: User }>>({
    queryKey: ['/api/events', params?.id, 'registrations'],
    enabled: !!params?.id,
  });

  const updateEventMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('PUT', `/api/events/${params?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id] });
      toast({ title: 'Event updated' });
      setEditingEvent(false);
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: InsertSession) => {
      return await apiRequest('POST', '/api/sessions', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id, 'sessions'] });
      toast({ title: 'Session created' });
      setShowSessionForm(false);
    },
  });

  const assignSpeakerMutation = useMutation({
    mutationFn: async ({ sessionId, speakerId }: { sessionId: string; speakerId: string }) => {
      return await apiRequest('PATCH', `/api/sessions/${sessionId}/assign-speaker`, {
        speaker: speakerId,
        invitationStatus: 'pending',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id, 'sessions'] });
      toast({ title: 'Speaker invitation sent' });
      setShowSpeakerDialog(false);
      setSessionForSpeaker(null);
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: string; status: string }) => {
      return await apiRequest('PATCH', `/api/applications/${applicationId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id, 'applications'] });
      toast({ title: 'Application updated' });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async (ticketCode: string) => {
      return await apiRequest<{ success: boolean; message: string }>('POST', '/api/registrations/checkin', { ticketCode });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id, 'registrations'] });
    },
  });

  const handleCheckIn = async (ticketCode: string): Promise<{ success: boolean; message: string }> => {
    try {
      const result = await checkInMutation.mutateAsync(ticketCode);
      return result;
    } catch (error: any) {
      return { success: false, message: error.message || 'Check-in failed' };
    }
  };

  const toggleCheckIn = async (registrationId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'checked-in' ? 'registered' : 'checked-in';
    try {
      await apiRequest('PATCH', `/api/registrations/${registrationId}`, { status: newStatus });
      queryClient.invalidateQueries({ queryKey: ['/api/events', params?.id, 'registrations'] });
      toast({ title: `Marked as ${newStatus}` });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const exportRegistrations = () => {
    const dataStr = JSON.stringify(registrations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registrations-${event?.title}.json`;
    link.click();
  };

  const filteredRegistrations = registrations.filter(reg =>
    `${reg.userDetails?.firstName} ${reg.userDetails?.lastName} ${reg.userDetails?.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  if (!event) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (editingEvent) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setEditingEvent(false)} data-testid="button-cancel-edit">
            ← Back to Event
          </Button>
        </div>
        <EventForm
          initialData={event}
          onSubmit={(data) => updateEventMutation.mutate(data)}
          isPending={updateEventMutation.isPending}
          isEdit
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Link href="/admin/events">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>
      </Link>

      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold mb-2">{event.title}</h1>
            <p className="text-muted-foreground">{event.description}</p>
          </div>
          <Button onClick={() => setEditingEvent(true)} data-testid="button-edit-event">
            Edit Event
          </Button>
        </div>
      </div>

      <Tabs defaultValue="sessions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sessions" data-testid="tab-sessions">Sessions</TabsTrigger>
          <TabsTrigger value="applications" data-testid="tab-applications">
            Applications
            {applications.filter(a => a.status === 'pending').length > 0 && (
              <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                {applications.filter(a => a.status === 'pending').length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="registrations" data-testid="tab-registrations">Registrations</TabsTrigger>
          <TabsTrigger value="checkin" data-testid="tab-checkin">Check-in</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Event Sessions</CardTitle>
                  <CardDescription>Manage sessions and assign speakers</CardDescription>
                </div>
                <Button onClick={() => setShowSessionForm(true)} data-testid="button-add-session">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Session
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No sessions created yet</div>
              ) : (
                <div className="space-y-3">
                  {sessions.map((session) => (
                    <div key={session._id} className="flex items-center justify-between p-4 rounded-md border" data-testid={`session-${session._id}`}>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{session.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(session.time), 'PPP p')} • {session.room}
                        </p>
                        {session.speakerDetails ? (
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-sm">
                              Speaker: {session.speakerDetails.firstName} {session.speakerDetails.lastName}
                            </span>
                            <Badge variant={
                              session.invitationStatus === 'accepted' ? 'default' :
                              session.invitationStatus === 'pending' ? 'secondary' :
                              session.invitationStatus === 'declined' ? 'destructive' : 'outline'
                            }>
                              {session.invitationStatus}
                            </Badge>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground mt-2">No speaker assigned</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSessionForSpeaker(session._id);
                          setShowSpeakerDialog(true);
                        }}
                        data-testid={`button-assign-speaker-${session._id}`}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        {session.speaker ? 'Reassign' : 'Assign'} Speaker
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications">
          <Card>
            <CardHeader>
              <CardTitle>Speaker Applications</CardTitle>
              <CardDescription>Review and manage speaker applications</CardDescription>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No applications yet</div>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app._id} className="p-4 rounded-md border" data-testid={`application-${app._id}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">
                            {app.speakerDetails.firstName} {app.speakerDetails.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">{app.speakerDetails.email}</p>
                          {app.pitch && (
                            <p className="text-sm mt-2">{app.pitch}</p>
                          )}
                        </div>
                        <Badge variant={
                          app.status === 'accepted' ? 'default' :
                          app.status === 'rejected' ? 'destructive' : 'secondary'
                        }>
                          {app.status}
                        </Badge>
                      </div>
                      {app.status === 'pending' && (
                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            onClick={() => updateApplicationMutation.mutate({ applicationId: app._id, status: 'accepted' })}
                            data-testid={`button-accept-${app._id}`}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateApplicationMutation.mutate({ applicationId: app._id, status: 'rejected' })}
                            data-testid={`button-reject-${app._id}`}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="registrations">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Registrations</CardTitle>
                  <CardDescription>{registrations.length} attendees registered</CardDescription>
                </div>
                <Button onClick={exportRegistrations} variant="outline" data-testid="button-export">
                  <Download className="h-4 w-4 mr-2" />
                  Export JSON
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or email..."
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              {filteredRegistrations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchTerm ? 'No registrations match your search' : 'No registrations yet'}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredRegistrations.map((reg) => (
                    <div
                      key={reg._id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`registration-${reg._id}`}
                    >
                      <div>
                        <p className="font-medium">
                          {reg.userDetails?.firstName} {reg.userDetails?.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{reg.userDetails?.email}</p>
                        <p className="text-sm text-muted-foreground">{reg.ticketType}</p>
                      </div>
                      <Badge variant={reg.status === 'checked-in' ? 'default' : 'secondary'}>
                        {reg.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checkin">
          <div className="grid gap-6 md:grid-cols-2">
            <CheckInScanner onScan={handleCheckIn} />
            <Card>
              <CardHeader>
                <CardTitle>Quick Check-in</CardTitle>
                <CardDescription>Manually check in attendees</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {registrations.map((reg) => (
                    <div
                      key={reg._id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`checkin-${reg._id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">
                          {reg.userDetails?.firstName} {reg.userDetails?.lastName}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={reg.status === 'checked-in' ? 'outline' : 'default'}
                        onClick={() => toggleCheckIn(reg._id, reg.status)}
                        data-testid={`button-checkin-${reg._id}`}
                      >
                        {reg.status === 'checked-in' ? 'Undo' : 'Check In'}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <SessionForm
        eventId={event._id}
        onSubmit={(data) => createSessionMutation.mutate(data as InsertSession)}
        isPending={createSessionMutation.isPending}
        open={showSessionForm}
        onOpenChange={setShowSessionForm}
      />

      <SpeakerAssignmentDialog
        open={showSpeakerDialog}
        onOpenChange={setShowSpeakerDialog}
        onAssign={(speakerId) => {
          if (sessionForSpeaker) {
            assignSpeakerMutation.mutate({ sessionId: sessionForSpeaker, speakerId });
          }
        }}
        isPending={assignSpeakerMutation.isPending}
      />
    </div>
  );
}
