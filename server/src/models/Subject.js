import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Subject code must be at least 2 characters'],
      maxlength: [20, 'Subject code cannot exceed 20 characters'],
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      minlength: [2, 'Subject name must be at least 2 characters'],
      maxlength: [150, 'Subject name cannot exceed 150 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      minlength: [2, 'Department must be at least 2 characters'],
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
      validate: {
        validator: Number.isInteger,
        message: 'Semester must be an integer',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    totalUnits: {
      type: Number,
      default: 5,
      min: [1, 'Total units must be at least 1'],
      max: [12, 'Total units cannot exceed 12'],
      validate: {
        validator: Number.isInteger,
        message: 'Total units must be an integer',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
  },
  {
    timestamps: true,
  },
);

subjectSchema.index({ department: 1, semester: 1 });
subjectSchema.index({ name: 'text', code: 'text' });

const Subject = mongoose.model('Subject', subjectSchema);

export default Subject;
