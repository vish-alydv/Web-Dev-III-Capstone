import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Plumber',
        'Electrician',
        'Tutor',
        'Carpenter',
        'Appliance Tech',
        'Painter',
      ],
      index: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    skills: {
      type: [String],
      default: [],
    },
    area: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    hourlyRate: {
      type: Number,
      required: true,
      min: 100,
    },
    visitFee: {
      type: Number,
      default: 149,
      min: 0,
    },
    experienceYears: {
      type: Number,
      default: 3,
      min: 0,
      max: 60,
    },
    availability: {
      type: String,
      enum: ['Available Today', 'Next-Day', 'Busy'],
      default: 'Available Today',
    },
    responseTimeMins: {
      type: Number,
      default: 20,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Provider', providerSchema);
