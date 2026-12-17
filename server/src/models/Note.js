import mongoose from 'mongoose';

export const NOTE_FILE_TYPES = ['PDF', 'DOC', 'DOCX', 'PPT', 'PPTX'];
export const CLOUDINARY_RESOURCE_TYPES = ['raw', 'image', 'auto'];

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher uploader reference is required'],
    },
    unit: {
      type: Number,
      required: [true, 'Unit is required'],
      min: [1, 'Unit must be at least 1'],
      max: [12, 'Unit cannot exceed 12'],
      validate: {
        validator: Number.isInteger,
        message: 'Unit must be an integer',
      },
    },
    topic: {
      type: String,
      trim: true,
      maxlength: [150, 'Topic cannot exceed 150 characters'],
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
      trim: true,
      match: [/^https?:\/\/\S+$/, 'File URL must be a valid HTTP/HTTPS URL without whitespace'],
    },
    cloudinaryPublicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      trim: true,
      minlength: [1, 'Cloudinary public ID cannot be empty'],
    },
    cloudinaryResourceType: {
      type: String,
      enum: {
        values: CLOUDINARY_RESOURCE_TYPES,
        message: 'Cloudinary resource type must be raw, image, or auto',
      },
      default: 'raw',
    },
    originalFileName: {
      type: String,
      required: [true, 'Original file name is required'],
      trim: true,
      minlength: [1, 'Original file name cannot be empty'],
    },
    fileType: {
      type: String,
      enum: {
        values: NOTE_FILE_TYPES,
        message: 'File type must be PDF, DOC, DOCX, PPT, or PPTX',
      },
      uppercase: true,
      required: [true, 'File type is required'],
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
      trim: true,
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required'],
      min: [1, 'File size must be greater than 0 bytes'],
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: [0, 'Download count cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Download count must be an integer',
      },
    },
  },
  {
    timestamps: true,
  },
);

noteSchema.index({ subject: 1, unit: 1, createdAt: -1 });
noteSchema.index({ uploadedBy: 1, createdAt: -1 });
noteSchema.index({ title: 'text', description: 'text', topic: 'text' });

const Note = mongoose.model('Note', noteSchema);

export default Note;
