import mongoose from 'mongoose';

const studentSubjectSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'AssignedBy reference is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

studentSubjectSchema.index({ student: 1, subject: 1 }, { unique: true });
studentSubjectSchema.index({ subject: 1, isActive: 1 });

const StudentSubject = mongoose.model('StudentSubject', studentSubjectSchema);

export default StudentSubject;
