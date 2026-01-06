import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type User } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search } from 'lucide-react';

interface SpeakerAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssign: (speakerId: string) => void;
  isPending?: boolean;
}

export function SpeakerAssignmentDialog({ open, onOpenChange, onAssign, isPending }: SpeakerAssignmentDialogProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: speakers = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/users/speakers'],
    enabled: open,
  });

  const filteredSpeakers = speakers.filter(speaker =>
    `${speaker.firstName} ${speaker.lastName} ${speaker.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign Speaker</DialogTitle>
          <DialogDescription>
            Search and select a speaker to invite for this session
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search speakers by name or email..."
              className="pl-10"
              data-testid="input-search-speaker"
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading speakers...</div>
            ) : filteredSpeakers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm ? 'No speakers found matching your search' : 'No speakers available'}
              </div>
            ) : (
              filteredSpeakers.map((speaker) => (
                <div
                  key={speaker._id}
                  className="flex items-center justify-between p-3 rounded-md border hover-elevate active-elevate-2"
                  data-testid={`speaker-item-${speaker._id}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {speaker.firstName?.[0]}{speaker.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{speaker.firstName} {speaker.lastName}</p>
                      <p className="text-sm text-muted-foreground">{speaker.email}</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => onAssign(speaker._id)}
                    disabled={isPending}
                    size="sm"
                    data-testid={`button-assign-${speaker._id}`}
                  >
                    Assign
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
