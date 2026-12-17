import mongoose from 'mongoose';

export const USER_ROLES = ['ADMIN', 'TEACHER', 'STUDENT'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      minlength: [8, 'Password hash must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: 'Role must be ADMIN, TEACHER, or STUDENT',
      },
      required: [true, 'Role is required'],
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
      default: '',
    },
    enrollmentId: {
      type: String,
      trim: true,
      maxlength: [50, 'Enrollment ID cannot exceed 50 characters'],
      set: (value) => (value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value),
    },
    semester: {
      type: Number,
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
      validate: {
        validator: (value) => value === undefined || value === null || Number.isInteger(value),
        message: 'Semester must be an integer',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index({ enrollmentId: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1, isActive: 1 });

const User = mongoose.model('User', userSchema);

export default User;
