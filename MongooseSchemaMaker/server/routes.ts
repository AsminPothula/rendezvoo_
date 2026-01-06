import type { Express } from "express";
import { createServer, type Server } from "http";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import multer from "multer";
import path from "path";
import { User } from "./models/User";
import { Event } from "./models/Event";
import { Session } from "./models/Session";
import { Registration } from "./models/Registration";
import { SpeakerProfile } from "./models/SpeakerProfile";
import { Feedback } from "./models/Feedback";
import { Message } from "./models/Message";
import { Application } from "./models/Application";
import {
  authenticateToken,
  requireRole,
  type AuthRequest,
} from "./middleware/auth";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
const MONGODB_URI = "mongodb+srv://sumithcena76:12345@cluster0.iekcd.mongodb.net/?appName=Cluster0/temp";

// Configure file upload
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, `${nanoid()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

export async function registerRoutes(app: Express): Promise<Server> {
  // Connect to MongoDB
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.warn(
      "⚠️  MongoDB not available, some features may not work:",
      (error as Error).message,
    );
    console.warn(
      "⚠️  To use full functionality, please set MONGODB_URI environment variable",
    );
  }

  // ============ Auth Routes ============
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName, role } = req.body;
      console.log('Signup request received:', { email, firstName, lastName, role });

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Allow attendee, speaker, and admin roles during signup
      const allowedRoles = ["attendee", "speaker", "admin"];
      const userRole = role && allowedRoles.includes(role) ? role : "attendee";
      console.log('Creating user with role:', userRole);

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: userRole,
      });

      console.log('User created:', { _id: user._id, email: user.email, role: user.role });

      const token = jwt.sign(
        { userId: user._id.toString(), role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      const userObj = user.toObject();
      delete (userObj as any).password;

      console.log('Sending response with role:', userObj.role);
      res.json({
        user: { ...userObj, _id: userObj._id.toString() },
        token,
      });
    } catch (error: any) {
      console.error('Signup error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign(
        { userId: user._id.toString(), role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      const userObj = user.toObject();
      delete (userObj as any).password;

      res.json({
        user: { ...userObj, _id: userObj._id.toString() },
        token,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ============ Event Routes ============
  app.get(
    "/api/events/upcoming",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({
          isPublished: true,
          date: { $gte: new Date() },
        }).sort({ date: 1 });
        res.json(events);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/past",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({
          isPublished: true,
          date: { $lt: new Date() },
        }).sort({ date: -1 });
        res.json(events);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/accepting-speakers",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({
          isPublished: true,
          isAcceptingSpeakers: true,
          date: { $gte: new Date() },
        });
        res.json(events);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/:id",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const event = await Event.findById(req.params.id);
        if (!event) {
          return res.status(404).json({ message: "Event not found" });
        }
        res.json(event);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/admin/events",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({ organizer: req.userId }).sort({
          date: -1,
        });
        res.json(events);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.post(
    "/api/events",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const eventData = { ...req.body, organizer: req.userId };
        const event = await Event.create(eventData);
        res.status(201).json(event);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.put(
    "/api/events/:id",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const event = await Event.findOne({
          _id: req.params.id,
          organizer: req.userId,
        });
        if (!event) {
          return res.status(404).json({ message: "Event not found" });
        }
        Object.assign(event, req.body);
        await event.save();
        res.json(event);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.delete(
    "/api/events/:id",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const event = await Event.findOneAndDelete({
          _id: req.params.id,
          organizer: req.userId,
        });
        if (!event) {
          return res.status(404).json({ message: "Event not found" });
        }
        res.json({ message: "Event deleted" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Session Routes ============
  app.get(
    "/api/events/:id/sessions",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const sessions = await Session.find({ event: req.params.id })
          .populate("speaker", "firstName lastName email")
          .sort({ time: 1 });

        const sessionsWithSpeaker = sessions.map((session) => {
          const obj = session.toObject();
          return {
            ...obj,
            speakerDetails: obj.speaker,
          };
        });

        res.json(sessionsWithSpeaker);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.post(
    "/api/sessions",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const session = await Session.create(req.body);
        res.status(201).json(session);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.patch(
    "/api/sessions/:id/assign-speaker",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const { speaker, invitationStatus } = req.body;
        const session = await Session.findByIdAndUpdate(
          req.params.id,
          { speaker, invitationStatus },
          { new: true },
        );
        if (!session) {
          return res.status(404).json({ message: "Session not found" });
        }
        res.json(session);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.patch(
    "/api/sessions/:id/invitation",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const { invitationStatus } = req.body;
        const session = await Session.findOne({
          _id: req.params.id,
          speaker: req.userId,
        });
        if (!session) {
          return res.status(404).json({ message: "Session not found" });
        }
        session.invitationStatus = invitationStatus;
        await session.save();
        res.json(session);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Registration Routes ============
  app.get(
    "/api/registrations/my",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const registrations = await Registration.find({ user: req.userId })
          .populate("event")
          .sort({ createdAt: -1 });
        res.json(registrations);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.post(
    "/api/registrations",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const { event, ticketType } = req.body;

        // Check if already registered
        const existing = await Registration.findOne({
          user: req.userId,
          event,
        });
        if (existing) {
          return res
            .status(400)
            .json({ message: "Already registered for this event" });
        }

        const ticketCode = nanoid(12).toUpperCase();
        const registration = await Registration.create({
          user: req.userId,
          event,
          ticketType,
          ticketCode,
          status: "registered",
        });

        res.status(201).json(registration);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/:id/registrations",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const registrations = await Registration.find({
          event: req.params.id,
        }).populate("user", "firstName lastName email");

        const regsWithUser = registrations.map((reg) => {
          const obj = reg.toObject();
          return {
            ...obj,
            userDetails: obj.user,
          };
        });

        res.json(regsWithUser);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.post(
    "/api/registrations/checkin",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const { ticketCode } = req.body;
        const registration = await Registration.findOne({ ticketCode });

        if (!registration) {
          return res.json({ success: false, message: "Invalid ticket code" });
        }

        if (registration.status === "checked-in") {
          return res.json({ success: false, message: "Already checked in" });
        }

        registration.status = "checked-in";
        await registration.save();

        return res.json({ success: true, message: "Successfully checked in!" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.patch(
    "/api/registrations/:id",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const { status } = req.body;
        const registration = await Registration.findByIdAndUpdate(
          req.params.id,
          { status },
          { new: true },
        );
        if (!registration) {
          return res.status(404).json({ message: "Registration not found" });
        }
        res.json(registration);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Speaker Profile Routes ============
  app.get(
    "/api/speaker/profile",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const profile = await SpeakerProfile.findOne({ user: req.userId });
        res.json(profile);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.post(
    "/api/speaker/profile",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const profile = await SpeakerProfile.create({
          ...req.body,
          user: req.userId,
        });
        res.status(201).json(profile);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.put(
    "/api/speaker/profile",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const profile = await SpeakerProfile.findOneAndUpdate(
          { user: req.userId },
          req.body,
          { new: true, upsert: true },
        );
        res.json(profile);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Speaker Session & Invitation Routes ============
  app.get(
    "/api/speaker/invitations",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const sessions = await Session.find({
          speaker: req.userId,
          invitationStatus: "pending",
        }).populate("event");
        res.json(sessions);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/speaker/sessions",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const sessions = await Session.find({
          speaker: req.userId,
          invitationStatus: "accepted",
        }).populate("event");
        res.json(sessions);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Application Routes ============
  app.post(
    "/api/applications",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const { event, pitch } = req.body;

        // Check if already applied
        const existing = await Application.findOne({
          speaker: req.userId,
          event,
        });
        if (existing) {
          return res
            .status(400)
            .json({ message: "Already applied to this event" });
        }

        const application = await Application.create({
          speaker: req.userId,
          event,
          pitch,
          status: "pending",
        });

        res.status(201).json(application);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/speaker/applications",
    authenticateToken,
    requireRole("speaker"),
    async (req: AuthRequest, res) => {
      try {
        const applications = await Application.find({ speaker: req.userId })
          .populate("event")
          .sort({ createdAt: -1 });
        res.json(applications);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/:id/applications",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const applications = await Application.find({ event: req.params.id })
          .populate("speaker", "firstName lastName email")
          .sort({ createdAt: -1 });

        const appsWithSpeaker = applications.map((app) => {
          const obj = app.toObject();
          return {
            ...obj,
            speakerDetails: obj.speaker,
          };
        });

        res.json(appsWithSpeaker);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.patch(
    "/api/applications/:id",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const { status } = req.body;
        const application = await Application.findByIdAndUpdate(
          req.params.id,
          { status },
          { new: true },
        );
        if (!application) {
          return res.status(404).json({ message: "Application not found" });
        }
        res.json(application);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Feedback Routes ============
  app.post(
    "/api/feedback",
    authenticateToken,
    async (req: AuthRequest, res) => {
      try {
        const feedback = await Feedback.create({
          ...req.body,
          user: req.userId,
        });
        res.status(201).json(feedback);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/events/:id/feedback",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const feedback = await Feedback.find({ event: req.params.id })
          .populate("user", "firstName lastName")
          .sort({ createdAt: -1 });
        res.json(feedback);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ User Routes ============
  app.get(
    "/api/users/speakers",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const speakers = await User.find({ role: "speaker" }, { password: 0 });
        res.json(speakers);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  // ============ Analytics Routes ============
  app.get(
    "/api/admin/analytics/registrations",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({ organizer: req.userId });
        const eventIds = events.map((e) => e._id);

        const registrations = await Registration.find({
          event: { $in: eventIds },
        })
          .populate("event", "title _id")
          .sort({ createdAt: -1 });

        res.json(registrations);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  app.get(
    "/api/admin/analytics/feedback",
    authenticateToken,
    requireRole("admin"),
    async (req: AuthRequest, res) => {
      try {
        const events = await Event.find({ organizer: req.userId });
        const eventIds = events.map((e) => e._id);

        const feedback = await Feedback.find({ event: { $in: eventIds } }).sort(
          { createdAt: -1 },
        );

        res.json(feedback);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    },
  );

  const httpServer = createServer(app);
  return httpServer;
}
