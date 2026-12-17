import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectDB, disconnectDB, getDbStatus, isPlaceholderMongoUri } from '../src/config/db.js';
import { parseEnv } from '../src/config/env.js';
import {
  Note,
  Notification,
  StudentSubject,
  Subject,
  TeacherSubject,
  User,
} from '../src/models/index.js';

let mongoServer;
let mongoUri;

async function syncAllModelIndexes() {
  await Promise.all([
    User.syncIndexes(),
    Subject.syncIndexes(),
    TeacherSubject.syncIndexes(),
    StudentSubject.syncIndexes(),
    Note.syncIndexes(),
    Notification.syncIndexes(),
  ]);
}

describe('Phase 2 — Database Configuration & Mongoose Models', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    mongoUri = mongoServer.getUri();
    await connectDB(mongoUri);
    await syncAllModelIndexes();
  });

  afterAll(async () => {
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    await Promise.all(
      Object.values(collections).map((collection) => collection.deleteMany({})),
    );
  });

  describe('Environment & MongoDB Connection', () => {
    it('validates environment variables and rejects invalid values', () => {
      const parsed = parseEnv({ NODE_ENV: 'test', PORT: '5050' });
      expect(parsed.NODE_ENV).toBe('test');
      expect(parsed.PORT).toBe(5050);

      expect(() => parseEnv({ NODE_ENV: 'staging' })).toThrow(/Invalid environment configuration/);
      expect(() => parseEnv({ PORT: '-10' })).toThrow(/Invalid environment configuration/);
    });

    it('detects placeholder URIs and rejects invalid connectDB calls', async () => {
      expect(isPlaceholderMongoUri('')).toBe(true);
      expect(
        isPlaceholderMongoUri('mongodb+srv://<username>:<password>@<cluster>.mongodb.net/db'),
      ).toBe(true);
      expect(isPlaceholderMongoUri(mongoUri)).toBe(false);

      await expect(connectDB('')).rejects.toThrow(/MONGODB_URI is not configured/);
    });

    it('maintains a live MongoDB connection, responds to ping, and disconnects cleanly', async () => {
      expect(getDbStatus()).toMatchObject({
        state: 'connected',
        connected: true,
      });

      const pingResult = await mongoose.connection.db.admin().ping();
      expect(pingResult.ok).toBe(1);

      await disconnectDB();
      expect(getDbStatus()).toEqual({
        state: 'disconnected',
        connected: false,
        name: null,
      });

      await connectDB(mongoUri);
      expect(getDbStatus().connected).toBe(true);
    });
  });

  describe('Model Creation, Timestamps & Field Protection', () => {
    it('creates all six models with automatic timestamps and hides passwordHash by default', async () => {
      const admin = await User.create({
        name: 'Admin User',
        email: 'Admin@College.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
        department: 'Administration',
      });

      const teacher = await User.create({
        name: 'Prof. Anita Rao',
        email: 'anita.rao@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'TEACHER',
        department: 'Computer Science',
        enrollmentId: 'EMP-101',
      });

      const student = await User.create({
        name: 'Rohan Sharma',
        email: 'rohan.sharma@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'STUDENT',
        department: 'Computer Science',
        enrollmentId: 'CS2026-001',
        semester: 5,
      });

      expect(admin.email).toBe('admin@college.edu');
      expect(admin.createdAt).toBeInstanceOf(Date);
      expect(admin.updatedAt).toBeInstanceOf(Date);

      const queriedStudent = await User.findById(student._id);
      expect(queriedStudent.passwordHash).toBeUndefined();

      const withPassword = await User.findById(student._id).select('+passwordHash');
      expect(withPassword.passwordHash).toBe('$2b$12$hashedpasswordvalue123456');

      const subject = await Subject.create({
        code: 'cs301',
        name: 'Database Management Systems',
        department: 'Computer Science',
        semester: 5,
        description: 'Relational algebra, SQL, normalization, and transactions.',
        totalUnits: 5,
        createdBy: admin._id,
      });

      expect(subject.code).toBe('CS301');
      expect(subject.createdAt).toBeInstanceOf(Date);

      const teacherMapping = await TeacherSubject.create({
        teacher: teacher._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      const studentMapping = await StudentSubject.create({
        student: student._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      expect(teacherMapping.isActive).toBe(true);
      expect(studentMapping.isActive).toBe(true);

      const note = await Note.create({
        title: 'Unit 2 — Normalization & Functional Dependencies',
        description: 'Covers 1NF through BCNF with solved examples.',
        subject: subject._id,
        uploadedBy: teacher._id,
        unit: 2,
        topic: 'BCNF Normalization',
        fileUrl: 'https://res.cloudinary.com/demo/raw/upload/v1/campusnotes/unit2.pdf',
        cloudinaryPublicId: 'campusnotes/notes/cs301/unit2',
        cloudinaryResourceType: 'raw',
        originalFileName: 'unit2-normalization.pdf',
        fileType: 'pdf',
        mimeType: 'application/pdf',
        fileSize: 1048576,
      });

      expect(note.fileType).toBe('PDF');
      expect(note.downloadCount).toBe(0);
      expect(note.topic).toBe('BCNF Normalization');
      expect(note.createdAt).toBeInstanceOf(Date);

      const notification = await Notification.create({
        recipient: student._id,
        subject: subject._id,
        note: note._id,
        triggeredBy: teacher._id,
        title: 'New note in CS301',
        message: 'Prof. Anita Rao uploaded "Unit 2 — Normalization & Functional Dependencies"',
      });

      expect(notification.isRead).toBe(false);
      expect(notification.type).toBe('NOTE_UPLOADED');
      expect(notification.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('References & Populate', () => {
    it('resolves ObjectId references across Subject, assignments, Note, and Notification', async () => {
      const admin = await User.create({
        name: 'System Admin',
        email: 'sysadmin@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
      });

      const teacher = await User.create({
        name: 'Dr. Vikram Mehta',
        email: 'vikram@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'TEACHER',
        department: 'Mathematics',
      });

      const student = await User.create({
        name: 'Neha Verma',
        email: 'neha@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'STUDENT',
        department: 'Mathematics',
        semester: 3,
      });

      const subject = await Subject.create({
        code: 'MA201',
        name: 'Linear Algebra',
        department: 'Mathematics',
        semester: 3,
        createdBy: admin._id,
      });

      const teacherSubject = await TeacherSubject.create({
        teacher: teacher._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      const studentSubject = await StudentSubject.create({
        student: student._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      const note = await Note.create({
        title: 'Eigenvalues and Eigenvectors',
        subject: subject._id,
        uploadedBy: teacher._id,
        unit: 3,
        topic: 'Spectral Decomposition',
        fileUrl: 'https://res.cloudinary.com/demo/raw/upload/v1/campusnotes/eigen.pptx',
        cloudinaryPublicId: 'campusnotes/notes/ma201/eigen',
        originalFileName: 'eigen.pptx',
        fileType: 'PPTX',
        mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        fileSize: 2048000,
      });

      const notification = await Notification.create({
        recipient: student._id,
        subject: subject._id,
        note: note._id,
        triggeredBy: teacher._id,
        title: 'New note in MA201',
        message: 'Dr. Vikram Mehta uploaded Eigenvalues and Eigenvectors',
      });

      const populatedTeacherSub = await TeacherSubject.findById(teacherSubject._id)
        .populate('teacher', 'name email role')
        .populate('subject', 'code name')
        .populate('assignedBy', 'name');
      expect(populatedTeacherSub.teacher.name).toBe('Dr. Vikram Mehta');
      expect(populatedTeacherSub.subject.code).toBe('MA201');
      expect(populatedTeacherSub.assignedBy.name).toBe('System Admin');

      const populatedStudentSub = await StudentSubject.findById(studentSubject._id)
        .populate('student', 'name role semester')
        .populate('subject', 'code name');
      expect(populatedStudentSub.student.name).toBe('Neha Verma');
      expect(populatedStudentSub.subject.name).toBe('Linear Algebra');

      const populatedNote = await Note.findById(note._id)
        .populate('subject', 'code name')
        .populate('uploadedBy', 'name email');
      expect(populatedNote.subject.code).toBe('MA201');
      expect(populatedNote.uploadedBy.email).toBe('vikram@college.edu');

      const populatedNotif = await Notification.findById(notification._id)
        .populate('recipient', 'name')
        .populate('subject', 'code')
        .populate('note', 'title unit')
        .populate('triggeredBy', 'name');
      expect(populatedNotif.recipient.name).toBe('Neha Verma');
      expect(populatedNotif.subject.code).toBe('MA201');
      expect(populatedNotif.note.unit).toBe(3);
      expect(populatedNotif.triggeredBy.name).toBe('Dr. Vikram Mehta');
    });
  });

  describe('Validation & Invalid Data Rejection', () => {
    it('rejects invalid User documents', async () => {
      await expect(
        User.create({
          name: 'A',
          email: 'not-an-email',
          passwordHash: 'short',
          role: 'SUPERADMIN',
          semester: 15,
        }),
      ).rejects.toThrow(mongoose.Error.ValidationError);

      await expect(
        User.create({
          name: 'Valid Name',
          email: 'valid@college.edu',
          passwordHash: '$2b$12$hashedpasswordvalue123456',
          role: 'STUDENT',
          semester: 2.5,
        }),
      ).rejects.toThrow(mongoose.Error.ValidationError);
    });

    it('rejects invalid Subject, Assignment, Note, and Notification documents', async () => {
      const dummyId = new mongoose.Types.ObjectId();

      await expect(
        Subject.create({
          code: 'X',
          name: 'S',
          department: 'CS',
          semester: 0,
          totalUnits: 20,
        }),
      ).rejects.toThrow(mongoose.Error.ValidationError);

      await expect(
        TeacherSubject.create({ teacher: dummyId }),
      ).rejects.toThrow(mongoose.Error.ValidationError);

      await expect(
        StudentSubject.create({ student: dummyId }),
      ).rejects.toThrow(mongoose.Error.ValidationError);

      await expect(
        Note.create({
          title: 'Hi',
          subject: dummyId,
          uploadedBy: dummyId,
          unit: 99,
          fileUrl: 'ftp://invalid-scheme/file.exe',
          cloudinaryPublicId: '',
          originalFileName: 'malware.exe',
          fileType: 'EXE',
          mimeType: 'application/x-msdownload',
          fileSize: 0,
          downloadCount: -1,
        }),
      ).rejects.toThrow(mongoose.Error.ValidationError);

      await expect(
        Notification.create({
          recipient: dummyId,
          type: 'UNKNOWN_TYPE',
          title: '',
          message: '',
        }),
      ).rejects.toThrow(mongoose.Error.ValidationError);
    });
  });

  describe('Unique Constraints & Sparse Indexes', () => {
    it('enforces unique User.email, sparse unique enrollmentId, and unique Subject.code', async () => {
      const admin = await User.create({
        name: 'Admin One',
        email: 'admin1@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
      });

      // Sparse index allows multiple users without enrollmentId (including empty/null inputs)
      await User.create({
        name: 'Admin Two',
        email: 'admin2@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
        enrollmentId: '',
      });
      await User.create({
        name: 'Admin Three',
        email: 'admin3@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
        enrollmentId: null,
      });

      await expect(
        User.create({
          name: 'Duplicate Email',
          email: 'ADMIN1@college.edu',
          passwordHash: '$2b$12$hashedpasswordvalue123456',
          role: 'STUDENT',
        }),
      ).rejects.toMatchObject({ code: 11000 });

      await User.create({
        name: 'Student One',
        email: 's1@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'STUDENT',
        enrollmentId: 'ENR-100',
      });

      await expect(
        User.create({
          name: 'Student Two',
          email: 's2@college.edu',
          passwordHash: '$2b$12$hashedpasswordvalue123456',
          role: 'STUDENT',
          enrollmentId: 'ENR-100',
        }),
      ).rejects.toMatchObject({ code: 11000 });

      await Subject.create({
        code: 'CS101',
        name: 'Intro to CS',
        department: 'Computer Science',
        semester: 1,
        createdBy: admin._id,
      });

      await expect(
        Subject.create({
          code: 'cs101',
          name: 'Duplicate Subject',
          department: 'Computer Science',
          semester: 1,
          createdBy: admin._id,
        }),
      ).rejects.toMatchObject({ code: 11000 });
    });

    it('enforces compound unique constraints on TeacherSubject and StudentSubject', async () => {
      const admin = await User.create({
        name: 'Admin',
        email: 'admin-u@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'ADMIN',
      });
      const teacher = await User.create({
        name: 'Teacher',
        email: 'teacher-u@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'TEACHER',
      });
      const student = await User.create({
        name: 'Student',
        email: 'student-u@college.edu',
        passwordHash: '$2b$12$hashedpasswordvalue123456',
        role: 'STUDENT',
      });
      const subject = await Subject.create({
        code: 'CS202',
        name: 'Data Structures',
        department: 'Computer Science',
        semester: 3,
        createdBy: admin._id,
      });

      await TeacherSubject.create({
        teacher: teacher._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      await expect(
        TeacherSubject.create({
          teacher: teacher._id,
          subject: subject._id,
          assignedBy: admin._id,
        }),
      ).rejects.toMatchObject({ code: 11000 });

      await StudentSubject.create({
        student: student._id,
        subject: subject._id,
        assignedBy: admin._id,
      });

      await expect(
        StudentSubject.create({
          student: student._id,
          subject: subject._id,
          assignedBy: admin._id,
        }),
      ).rejects.toMatchObject({ code: 11000 });
    });
  });
});
