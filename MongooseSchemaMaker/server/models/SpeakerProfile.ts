import mongoose from 'mongoose';

const linkSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
}, { _id: false });

const speakerProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  bio: String,
  topics: [String],
  links: [linkSchema],
}, {
  timestamps: false,
});

export const SpeakerProfile = mongoose.model('SpeakerProfile', speakerProfileSchema);
