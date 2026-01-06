import mongoose from 'mongoose';

const ticketTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
}, { _id: false });

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  date: Date,
  venue: String,
  capacity: Number,
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  isAcceptingSpeakers: {
    type: Boolean,
    default: false,
  },
  ticketTypes: [ticketTypeSchema],
}, {
  timestamps: false,
});

export const Event = mongoose.model('Event', eventSchema);
