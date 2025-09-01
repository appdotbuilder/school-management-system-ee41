import { z } from 'zod';

// Student schemas
export const studentSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  studentId: z.string(),
  dateOfBirth: z.coerce.date(),
  gradeLevel: z.number().int(),
  email: z.string().email(),
  phoneNumber: z.string(),
  address: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Student = z.infer<typeof studentSchema>;

export const createStudentInputSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  studentId: z.string().min(1),
  dateOfBirth: z.string().or(z.date()),
  gradeLevel: z.number().int().min(1).max(12),
  email: z.string().email(),
  phoneNumber: z.string().min(1),
  address: z.string().min(1)
});

export type CreateStudentInput = z.infer<typeof createStudentInputSchema>;

export const updateStudentInputSchema = z.object({
  id: z.number(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  studentId: z.string().min(1).optional(),
  dateOfBirth: z.string().or(z.date()).optional(),
  gradeLevel: z.number().int().min(1).max(12).optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().min(1).optional(),
  address: z.string().min(1).optional()
});

export type UpdateStudentInput = z.infer<typeof updateStudentInputSchema>;

// Teacher schemas
export const teacherSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  employeeId: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  subjectTaught: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Teacher = z.infer<typeof teacherSchema>;

export const createTeacherInputSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  employeeId: z.string().min(1),
  email: z.string().email(),
  phoneNumber: z.string().min(1),
  subjectTaught: z.string().min(1)
});

export type CreateTeacherInput = z.infer<typeof createTeacherInputSchema>;

export const updateTeacherInputSchema = z.object({
  id: z.number(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  employeeId: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().min(1).optional(),
  subjectTaught: z.string().min(1).optional()
});

export type UpdateTeacherInput = z.infer<typeof updateTeacherInputSchema>;

// Course schemas
export const courseSchema = z.object({
  id: z.number(),
  courseName: z.string(),
  courseCode: z.string(),
  description: z.string().nullable(),
  credits: z.number(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Course = z.infer<typeof courseSchema>;

export const createCourseInputSchema = z.object({
  courseName: z.string().min(1),
  courseCode: z.string().min(1),
  description: z.string().nullable().optional(),
  credits: z.number().int().min(1)
});

export type CreateCourseInput = z.infer<typeof createCourseInputSchema>;

export const updateCourseInputSchema = z.object({
  id: z.number(),
  courseName: z.string().min(1).optional(),
  courseCode: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  credits: z.number().int().min(1).optional()
});

export type UpdateCourseInput = z.infer<typeof updateCourseInputSchema>;

// Class schemas
export const classSchema = z.object({
  id: z.number(),
  className: z.string(),
  classCode: z.string(),
  courseId: z.number(),
  teacherId: z.number(),
  academicYear: z.string(),
  semester: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Class = z.infer<typeof classSchema>;

export const createClassInputSchema = z.object({
  className: z.string().min(1),
  classCode: z.string().min(1),
  courseId: z.number(),
  teacherId: z.number(),
  academicYear: z.string().min(1),
  semester: z.enum(['Fall', 'Spring', 'Summer'])
});

export type CreateClassInput = z.infer<typeof createClassInputSchema>;

export const updateClassInputSchema = z.object({
  id: z.number(),
  className: z.string().min(1).optional(),
  classCode: z.string().min(1).optional(),
  courseId: z.number().optional(),
  teacherId: z.number().optional(),
  academicYear: z.string().min(1).optional(),
  semester: z.enum(['Fall', 'Spring', 'Summer']).optional()
});

export type UpdateClassInput = z.infer<typeof updateClassInputSchema>;

// Grade schemas
export const gradeSchema = z.object({
  id: z.number(),
  studentId: z.number(),
  classId: z.number(),
  gradeValue: z.string(),
  assignedDate: z.coerce.date(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Grade = z.infer<typeof gradeSchema>;

export const createGradeInputSchema = z.object({
  studentId: z.number(),
  classId: z.number(),
  gradeValue: z.enum(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F']),
  assignedDate: z.string().or(z.date()),
  notes: z.string().nullable().optional()
});

export type CreateGradeInput = z.infer<typeof createGradeInputSchema>;

export const updateGradeInputSchema = z.object({
  id: z.number(),
  studentId: z.number().optional(),
  classId: z.number().optional(),
  gradeValue: z.enum(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F']).optional(),
  assignedDate: z.string().or(z.date()).optional(),
  notes: z.string().nullable().optional()
});

export type UpdateGradeInput = z.infer<typeof updateGradeInputSchema>;

// Parent schemas
export const parentSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  address: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export type Parent = z.infer<typeof parentSchema>;

export const createParentInputSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phoneNumber: z.string().min(1),
  address: z.string().min(1)
});

export type CreateParentInput = z.infer<typeof createParentInputSchema>;

export const updateParentInputSchema = z.object({
  id: z.number(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().min(1).optional(),
  address: z.string().min(1).optional()
});

export type UpdateParentInput = z.infer<typeof updateParentInputSchema>;

// Parent-Student relationship schema
export const parentStudentSchema = z.object({
  id: z.number(),
  parentId: z.number(),
  studentId: z.number(),
  createdAt: z.coerce.date()
});

export type ParentStudent = z.infer<typeof parentStudentSchema>;

export const createParentStudentInputSchema = z.object({
  parentId: z.number(),
  studentId: z.number()
});

export type CreateParentStudentInput = z.infer<typeof createParentStudentInputSchema>;

// Common schemas for operations
export const deleteInputSchema = z.object({
  id: z.number()
});

export type DeleteInput = z.infer<typeof deleteInputSchema>;

export const getByIdInputSchema = z.object({
  id: z.number()
});

export type GetByIdInput = z.infer<typeof getByIdInputSchema>;