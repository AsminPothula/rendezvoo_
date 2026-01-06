import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertSpeakerProfileSchema, type InsertSpeakerProfile, type UpdateSpeakerProfile } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';

interface ProfileFormProps {
  initialData?: UpdateSpeakerProfile & { user: string };
  onSubmit: (data: InsertSpeakerProfile | UpdateSpeakerProfile) => void;
  isPending?: boolean;
}

export function ProfileForm({ initialData, onSubmit, isPending }: ProfileFormProps) {
  const form = useForm<InsertSpeakerProfile>({
    resolver: zodResolver(insertSpeakerProfileSchema),
    defaultValues: initialData || {
      user: '',
      bio: '',
      topics: [],
      links: [],
    },
  });

  const { fields: topicFields, append: appendTopic, remove: removeTopic } = useFieldArray<any, any>({
    control: form.control,
    name: 'topics',
  });

  const { fields: linkFields, append: appendLink, remove: removeLink } = useFieldArray<any, any>({
    control: form.control,
    name: 'links',
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Speaker Profile</CardTitle>
        <CardDescription>Share your expertise and experience</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Biography</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Tell us about yourself, your experience, and what you're passionate about..."
                      rows={5}
                      data-testid="input-bio"
                    />
                  </FormControl>
                  <FormDescription>This will be shown to event organizers</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <div className="flex items-center justify-between mb-3">
                <FormLabel>Topics & Expertise</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendTopic('')}
                  data-testid="button-add-topic"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Topic
                </Button>
              </div>
              <div className="space-y-2">
                {topicFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <Input
                      {...form.register(`topics.${index}` as const)}
                      placeholder="e.g., Web Development, AI, Cloud Computing"
                      data-testid={`input-topic-${index}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTopic(index)}
                      data-testid={`button-remove-topic-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {topicFields.length === 0 && (
                  <p className="text-sm text-muted-foreground">No topics added yet</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <FormLabel>Links</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendLink({ name: '', url: '' })}
                  data-testid="button-add-link"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Link
                </Button>
              </div>
              <div className="space-y-3">
                {linkFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <Input
                      {...form.register(`links.${index}.name` as const)}
                      placeholder="Link name (e.g., Website, LinkedIn)"
                      className="w-1/3"
                      data-testid={`input-link-name-${index}`}
                    />
                    <Input
                      {...form.register(`links.${index}.url` as const)}
                      placeholder="https://..."
                      className="flex-1"
                      data-testid={`input-link-url-${index}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLink(index)}
                      data-testid={`button-remove-link-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {linkFields.length === 0 && (
                  <p className="text-sm text-muted-foreground">No links added yet</p>
                )}
              </div>
            </div>

            <Button type="submit" disabled={isPending} data-testid="button-save-profile">
              {isPending ? 'Saving...' : 'Save Profile'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
