import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertFeedbackSchema, type InsertFeedback } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface FeedbackFormProps {
  eventId: string;
  eventTitle: string;
  onSubmit: (data: InsertFeedback) => void;
  isPending?: boolean;
}

export function FeedbackForm({ eventId, eventTitle, onSubmit, isPending }: FeedbackFormProps) {
  const [hoveredRating, setHoveredRating] = useState(0);

  const form = useForm<InsertFeedback>({
    resolver: zodResolver(insertFeedbackSchema),
    defaultValues: {
      event: eventId,
      user: '', // Will be set by backend
      rating: 0,
      comment: '',
    },
  });

  const currentRating = form.watch('rating');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share Your Feedback</CardTitle>
        <CardDescription>How was your experience at {eventTitle}?</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => field.onChange(rating)}
                          onMouseEnter={() => setHoveredRating(rating)}
                          onMouseLeave={() => setHoveredRating(0)}
                          className="hover-elevate active-elevate-2 rounded-sm p-1"
                          data-testid={`button-rating-${rating}`}
                        >
                          <Star
                            className={cn(
                              'h-8 w-8 transition-colors',
                              (hoveredRating >= rating || currentRating >= rating)
                                ? 'fill-primary text-primary'
                                : 'text-muted-foreground'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Share your thoughts about the event..."
                      rows={4}
                      data-testid="input-comment"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isPending} data-testid="button-submit">
              {isPending ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
