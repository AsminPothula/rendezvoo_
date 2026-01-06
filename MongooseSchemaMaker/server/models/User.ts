import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['attendee', 'speaker', 'admin'],
    default: 'attendee',
  },
  firstName: String,
  lastName: String,
}, {
  timestamps: false,
});

export const User = mongoose.model('User', userSchema);
