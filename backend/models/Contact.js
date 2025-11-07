import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Please provide a contact name'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  company: {
    type: String,
    trim: true,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  customFields: {
    type: Map,
    of: String,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'blocked'],
    default: 'active',
  },
  notes: {
    type: String,
  },
  lastMessagedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Compound index for user and phone
contactSchema.index({ userId: 1, phone: 1 }, { unique: true });

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;

