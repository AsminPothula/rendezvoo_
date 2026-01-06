import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { type SpeakerProfile, type Session, type Event, type Application } from '@shared/schema';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/speaker/ProfileForm';
import { InvitationCard } from '@/components/speaker/InvitationCard';
import { SessionCard } from '@/components/speaker/SessionCard';
import { User, Bell, Calendar, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

export default function SpeakerDashboard() {
  const { toast } = useToast();

  const { data: profile } = useQuery<SpeakerProfile>({
    queryKey: ['/api/speaker/profile'],
  });

  const { data: invitations = [] } = useQuery<Array<Session & { event: Event }>>({
    queryKey: ['/api/speaker/invitations'],
  });

  const { data: mySessions = [] } = useQuery<Array<Session & { event: Event }>>({
    queryKey: ['/api/speaker/sessions'],
  });

  const { data: myApplications = [] } = useQuery<Array<Application & { event: Event }>>({
    queryKey: ['/api/speaker/applications'],
  });

  const profileMutation = useMutation({
    mutationFn: async (data: any) => {
      if (profile) {
        return await apiRequest('PUT', '/api/speaker/profile', data);
      }
      return await apiRequest('POST', '/api/speaker/profile', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/speaker/profile'] });
      toast({
        title: 'Profile updated',
        description: 'Your speaker profile has been saved successfully.',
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

  const respondToInvitationMutation = useMutation({
    mutationFn: async ({ sessionId, status }: { sessionId: string; status: 'accepted' | 'declined' }) => {
      return await apiRequest('PATCH', `/api/sessions/${sessionId}/invitation`, { invitationStatus: status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/speaker/invitations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/speaker/sessions'] });
      toast({
        title: 'Response recorded',
        description: 'The event organizer has been notified.',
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

  const pendingInvitations = invitations.filter(inv => inv.invitationStatus === 'pending');
  const acceptedSessions = mySessions.filter(s => s.invitationStatus === 'accepted');

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">Speaker Dashboard</h1>
        <p className="text-muted-foreground">Manage your profile, invitations, and sessions</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile" data-testid="tab-profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="invitations" data-testid="tab-invitations">
            <Bell className="h-4 w-4 mr-2" />
            Invitations
            {pendingInvitations.length > 0 && (
              <span className="ml-2 bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                {pendingInvitations.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="sessions" data-testid="tab-sessions">
            <Calendar className="h-4 w-4 mr-2" />
            My Sessions
          </TabsTrigger>
          <TabsTrigger value="applications" data-testid="tab-applications">
            <Send className="h-4 w-4 mr-2" />
            Applications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileForm
            initialData={profile}
            onSubmit={(data) => profileMutation.mutate(data)}
            isPending={profileMutation.isPending}
          />
        </TabsContent>

        <TabsContent value="invitations">
          <Card>
            <CardHeader>
              <CardTitle>Speaking Invitations</CardTitle>
              <CardDescription>Event organizers have invited you to speak at these sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingInvitations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No pending invitations
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingInvitations.map((invitation) => (
                    <InvitationCard
                      key={invitation._id}
                      session={invitation}
                      event={invitation.event}
                      onAccept={() => respondToInvitationMutation.mutate({ sessionId: invitation._id, status: 'accepted' })}
                      onDecline={() => respondToInvitationMutation.mutate({ sessionId: invitation._id, status: 'declined' })}
                      isPending={respondToInvitationMutation.isPending}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle>Accepted Sessions</CardTitle>
              <CardDescription>Sessions you've committed to speaking at</CardDescription>
            </CardHeader>
            <CardContent>
              {acceptedSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No accepted sessions yet
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {acceptedSessions.map((session) => (
                    <SessionCard
                      key={session._id}
                      session={session}
                      event={session.event}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>My Applications</CardTitle>
                  <CardDescription>Track your speaking applications</CardDescription>
                </div>
                <Link href="/speaker/browse">
                  <Button variant="outline" data-testid="button-browse-events">Browse Events</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {myApplications.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven't applied to any events yet</p>
                  <Link href="/speaker/browse">
                    <Button variant="outline">Browse Events</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myApplications.map((app) => (
                    <div
                      key={app._id}
                      className="flex items-center justify-between p-4 rounded-md border"
                      data-testid={`application-${app._id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{app.event.title}</p>
                        {app.pitch && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{app.pitch}</p>
                        )}
                      </div>
                      <div className="ml-4">
                        {app.status === 'pending' && <span className="text-sm text-muted-foreground">Pending</span>}
                        {app.status === 'viewed' && <span className="text-sm text-muted-foreground">Viewed</span>}
                        {app.status === 'accepted' && <span className="text-sm text-green-600 font-medium">Accepted</span>}
                        {app.status === 'rejected' && <span className="text-sm text-destructive font-medium">Rejected</span>}
                      </div>
                    </div>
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
