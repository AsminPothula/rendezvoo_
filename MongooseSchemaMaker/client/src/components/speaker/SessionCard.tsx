import { type Session, type Event } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'wouter';

interface SessionCardProps {
  session: Session;
  event: Event;
  showUploadButton?: boolean;
}

export function SessionCard({ session, event, showUploadButton = true }: SessionCardProps) {
  const sessionTime = new Date(session.time);

  const getStatusBadge = () => {
    if (session.invitationStatus === 'accepted') {
      return <Badge variant="default">Accepted</Badge>;
    }
    if (session.invitationStatus === 'pending') {
      return <Badge variant="secondary">Pending</Badge>;
    }
    if (session.invitationStatus === 'declined') {
      return <Badge variant="destructive">Declined</Badge>;
    }
    return null;
  };

  return (
    <Card data-testid={`card-session-${session._id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold">{session.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">at {event.title}</p>
          </div>
          {getStatusBadge()}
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

        {session.uploads.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Uploaded Files:</p>
            <div className="space-y-1">
              {session.uploads.map((upload, idx) => (
                <a
                  key={idx}
                  href={upload}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline block truncate"
                  data-testid={`link-upload-${idx}`}
                >
                  {upload.split('/').pop()}
                </a>
              ))}
            </div>
          </div>
        )}

        {showUploadButton && session.invitationStatus === 'accepted' && (
          <Link href={`/speaker/sessions/${session._id}/upload`}>
            <Button variant="outline" className="w-full" data-testid={`button-upload-${session._id}`}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Materials
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
