import { z } from "zod";

// ============ User Schema ============
export const userSchema = z.object({
  _id: z.string(),
  email: z.string().email(),
  password: z.string(),
  role: z.enum(['attendee', 'speaker', 'admin']).default('attendee'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const insertUserSchema = userSchema.omit({ _id: true });
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export const signupSchema = insertUserSchema.extend({
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(['attendee', 'speaker', 'admin']).default('attendee'),
});

export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;

// ============ Event Schema ============
export const ticketTypeSchema = z.object({
  name: z.string(),
  price: z.number().min(0),
});

export const eventSchema = z.object({
  _id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  date: z.string(), // ISO date string
  venue: z.string().optional(),
  capacity: z.number().optional(),
  organizer: z.string(), // User ID
  isPublished: z.boolean().default(false),
  isAcceptingSpeakers: z.boolean().default(false),
  ticketTypes: z.array(ticketTypeSchema).default([]),
});

export const insertEventSchema = eventSchema.omit({ _id: true });
export const updateEventSchema = insertEventSchema.partial();

export type Event = z.infer<typeof eventSchema>;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type UpdateEvent = z.infer<typeof updateEventSchema>;
export type TicketType = z.infer<typeof ticketTypeSchema>;

// ============ Session Schema ============
export const sessionSchema = z.object({
  _id: z.string(),
  title: z.string(),
  time: z.string(), // ISO date string
  room: z.string().optional(),
  event: z.string(), // Event ID
  speaker: z.string().optional().nullable(), // User ID of assigned speaker
  invitationStatus: z.enum(['none', 'pending', 'accepted', 'declined']).default('none'),
  uploads: z.array(z.string()).default([]), // URLs to slides/files
});

export const insertSessionSchema = sessionSchema.omit({ _id: true });
export const updateSessionSchema = insertSessionSchema.partial();

export type Session = z.infer<typeof sessionSchema>;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type UpdateSession = z.infer<typeof updateSessionSchema>;

// ============ Registration Schema ============
export const registrationSchema = z.object({
  _id: z.string(),
  user: z.string(), // User ID
  event: z.string(), // Event ID
  ticketType: z.string(),
  ticketCode: z.string(), // Unique code for QR
  status: z.enum(['registered', 'checked-in']).default('registered'),
  createdAt: z.string(), // ISO date string
});

export const insertRegistrationSchema = registrationSchema.omit({ _id: true, ticketCode: true, createdAt: true });

export type Registration = z.infer<typeof registrationSchema>;
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;

// ============ Speaker Profile Schema ============
export const linkSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

export const speakerProfileSchema = z.object({
  _id: z.string(),
  user: z.string(), // User ID (unique)
  bio: z.string().optional(),
  topics: z.array(z.string()).default([]),
  links: z.array(linkSchema).default([]),
});

export const insertSpeakerProfileSchema = speakerProfileSchema.omit({ _id: true });
export const updateSpeakerProfileSchema = insertSpeakerProfileSchema.partial();

export type SpeakerProfile = z.infer<typeof speakerProfileSchema>;
export type InsertSpeakerProfile = z.infer<typeof insertSpeakerProfileSchema>;
export type UpdateSpeakerProfile = z.infer<typeof updateSpeakerProfileSchema>;
export type Link = z.infer<typeof linkSchema>;

// ============ Feedback Schema ============
export const feedbackSchema = z.object({
  _id: z.string(),
  user: z.string(), // User ID
  event: z.string(), // Event ID
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  createdAt: z.string(), // ISO date string
});

export const insertFeedbackSchema = feedbackSchema.omit({ _id: true, createdAt: true });

export type Feedback = z.infer<typeof feedbackSchema>;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// ============ Message Schema ============
export const messageSchema = z.object({
  _id: z.string(),
  sender: z.string(), // User ID
  receiver: z.string(), // User ID
  event: z.string(), // Event ID for context
  content: z.string(),
  timestamp: z.string(), // ISO date string
});

export const insertMessageSchema = messageSchema.omit({ _id: true, timestamp: true });

export type Message = z.infer<typeof messageSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// ============ Application Schema ============
export const applicationSchema = z.object({
  _id: z.string(),
  speaker: z.string(), // User ID
  event: z.string(), // Event ID
  status: z.enum(['pending', 'viewed', 'accepted', 'rejected']).default('pending'),
  pitch: z.string().optional(),
  createdAt: z.string(), // ISO date string
});

export const insertApplicationSchema = applicationSchema.omit({ _id: true, createdAt: true });
export const updateApplicationSchema = z.object({
  status: z.enum(['pending', 'viewed', 'accepted', 'rejected']),
});

export type Application = z.infer<typeof applicationSchema>;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type UpdateApplication = z.infer<typeof updateApplicationSchema>;

// ============ Auth Response ============
export type AuthResponse = {
  user: User;
  token: string;
};
