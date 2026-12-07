import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: null
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      unique: true,
      sparse: true
    },
    password: {
      type: String,
      default: null
    },
    faculty: {
      type: String,
      trim: true,
      default: 'كلية العلوم - جامعة عين شمس'
    },
    department: {
      type: String,
      trim: true,
      default: null
    },
    academicYear: {
      type: String,
      trim: true,
      default: null
    },
    interests: {
      type: [String],
      default: []
    },
    points: {
      type: Number,
      default: 0
    },
    isOnboardingComplete: {
      type: Boolean,
      default: false
    },
    hasSubmittedFeedback: {
      type: Boolean,
      default: false
    },
    feedback: [
      {
        activityTitle: String,
        rating: Number,
        comment: String,
        submittedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    completedChallenges: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Challenge',
      default: []
    },
    pendingChallenges: [
      {
        challenge: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Challenge',
          required: true
        },
        submittedAt: {
          type: Date,
          default: Date.now
        },
        note: {
          type: String,
          default: ''
        },
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'pending'
        }
      }
    ]
  },
  { timestamps: true }
);

if (mongoose.models && mongoose.models.Student) {
  try {
    mongoose.deleteModel('Student');
  } catch (e) {
    delete (mongoose.models as any).Student;
  }
}

export default mongoose.models.Student || mongoose.model('Student', studentSchema);
