import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  time: Date,
  room: String,
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  speaker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  invitationStatus: {
    type: String,
    enum: ['none', 'pending', 'accepted', 'declined'],
    default: 'none',
  },
  uploads: [{
    type: String,
  }],
}, {
  timestamps: false,
});

export const Session = mongoose.model('Session', sessionSchema);
