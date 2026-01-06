import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  ticketType: {
    type: String,
    required: true,
  },
  ticketCode: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['registered', 'checked-in'],
    default: 'registered',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false,
});

export const Registration = mongoose.model('Registration', registrationSchema);
