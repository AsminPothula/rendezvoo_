import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertSessionSchema, type InsertSession, type UpdateSession } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface SessionFormProps {
  eventId: string;
  initialData?: UpdateSession & { _id?: string };
  onSubmit: (data: InsertSession | UpdateSession) => void;
  isPending?: boolean;
  isEdit?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SessionForm({ eventId, initialData, onSubmit, isPending, isEdit, open, onOpenChange }: SessionFormProps) {
  const form = useForm<InsertSession>({
    resolver: zodResolver(insertSessionSchema),
    defaultValues: initialData || {
      title: '',
      time: '',
      room: '',
      event: eventId,
      speaker: null,
      invitationStatus: 'none',
      uploads: [],
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Session' : 'Add Session'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update session details' : 'Create a new session for this event'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Keynote: The Future of AI" data-testid="input-session-title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time</FormLabel>
                  <FormControl>
                    <Input {...field} type="datetime-local" data-testid="input-session-time" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="room"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room/Location</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Main Hall" data-testid="input-session-room" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-session">
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-save-session">
                {isPending ? 'Saving...' : isEdit ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
