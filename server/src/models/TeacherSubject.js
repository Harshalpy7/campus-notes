import mongoose from 'mongoose';

const teacherSubjectSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher reference is required'],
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

teacherSubjectSchema.index({ teacher: 1, subject: 1 }, { unique: true });
teacherSubjectSchema.index({ subject: 1, isActive: 1 });

const TeacherSubject = mongoose.model('TeacherSubject', teacherSubjectSchema);

export default TeacherSubject;
