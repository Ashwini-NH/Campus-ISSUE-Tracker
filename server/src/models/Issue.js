import mongoose from 'mongoose';

export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const CATEGORIES = ['electrical', 'plumbing', 'it', 'furniture', 'cleaning', 'other'];

// The status workflow: each status lists the statuses it may move to.
// The server enforces this in the controller; the client mirrors it to hide invalid choices.
export const ALLOWED_TRANSITIONS = {
  open: ['in_progress', 'closed'],
  in_progress: ['resolved', 'open'],
  resolved: ['closed', 'in_progress'],
  closed: ['open'],
};

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    category: { type: String, enum: CATEGORIES, default: 'other' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'open' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

// Indexes match the most common dashboard filters.
issueSchema.index({ status: 1, priority: 1 });
issueSchema.index({ category: 1 });

issueSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Issue = mongoose.model('Issue', issueSchema);
