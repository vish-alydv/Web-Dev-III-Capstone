import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'completed'],
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const serviceRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Provider',
      required: true,
      index: true,
    },
    serviceTitle: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: 800,
    },
    area: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: 250,
    },
    preferredDate: {
      type: String,
      required: true,
    },
    preferredSlot: {
      type: String,
      enum: ['Morning (9 AM - 12 PM)', 'Afternoon (12 PM - 4 PM)', 'Evening (4 PM - 8 PM)'],
      default: 'Morning (9 AM - 12 PM)',
    },
    quotedRate: {
      type: Number,
      required: true,
    },
    urgency: {
      type: String,
      enum: ['Standard', 'Same-Day Express'],
      default: 'Standard',
    },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'completed'],
      default: 'requested',
      index: true,
    },
    providerNote: {
      type: String,
      trim: true,
      default: '',
    },
    completedAt: {
      type: Date,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: () => [{ status: 'requested', note: 'Job request sent by customer' }],
    },
  },
  { timestamps: true }
);

export default mongoose.model('ServiceRequest', serviceRequestSchema);
