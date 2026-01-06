import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  speaker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'viewed', 'accepted', 'rejected'],
    default: 'pending',
  },
  pitch: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false,
});

export const Application = mongoose.model('Application', applicationSchema);
