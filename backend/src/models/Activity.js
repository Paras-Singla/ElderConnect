import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an activity title'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Temple Visit',
        'Morning Park Walk',
        'Pottery Workshop',
        'Knitting and Craft Workshop',
        'Yoga and Meditation',
        'Painting Workshop',
        'Cultural Music Evening',
        'Gardening Session',
        'Cooking Workshop',
        'Museum Visit',
        'Spiritual Gathering',
        'Indoor Games and Chess',
        'Community Picnic',
      ],
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    time: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      default: '2 hrs',
    },
    venue: {
      type: String,
      required: true,
    },
    locality: {
      type: String,
      required: true,
      index: true,
    },
    location: {
      type: String,
      default: function () {
        return this.locality;
      },
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    advancePaymentAmount: {
      type: Number,
      default: function () {
        return this.price;
      },
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 2,
    },
    bookedSeats: {
      type: Number,
      default: 0,
      min: 0,
    },
    mobilityRequirement: {
      type: String,
      enum: [
        'Independent',
        'Walking Stick Friendly',
        'Wheelchair Friendly',
        'Seated / All Mobility',
      ],
      required: true,
      default: 'Seated / All Mobility',
      index: true,
    },
    accessibilityTags: {
      type: [String],
      default: ['Ramp Access', 'Resting Seats', 'First-Aid Kit'],
    },
    ageSuitability: {
      type: String,
      default: '60+ years',
    },
    requiredCaretakerCount: {
      type: Number,
      default: 1,
    },
    imageKey: {
      type: String,
      default: 'park',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    highlights: {
      type: [String],
      default: ['Door-to-door transport', 'Accompanied by verified caretaker', 'Refreshments provided'],
    },
    status: {
      type: String,
      enum: ['Published', 'Draft', 'Cancelled', 'Completed'],
      default: 'Published',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for available seats
ActivitySchema.virtual('availableSeats').get(function () {
  return Math.max(0, this.totalSeats - this.bookedSeats);
});

ActivitySchema.set('toJSON', { virtuals: true });
ActivitySchema.set('toObject', { virtuals: true });

export const Activity = mongoose.model('Activity', ActivitySchema);
