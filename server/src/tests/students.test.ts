import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { type CreateStudentInput, type UpdateStudentInput } from '../schema';
import { createStudent, getStudents, getStudentById, updateStudent, deleteStudent } from '../handlers/students';
import { sql } from 'drizzle-orm';

// Test data
const testStudentInput: CreateStudentInput = {
  firstName: 'John',
  lastName: 'Doe',
  studentId: 'STU001',
  dateOfBirth: '2010-05-15',
  gradeLevel: 8,
  email: 'john.doe@school.edu',
  phoneNumber: '+1-555-0123',
  address: '123 Main St, Anytown, ST 12345'
};

const testStudentInput2: CreateStudentInput = {
  firstName: 'Jane',
  lastName: 'Smith',
  studentId: 'STU002',
  dateOfBirth: '2009-08-22',
  gradeLevel: 9,
  email: 'jane.smith@school.edu',
  phoneNumber: '+1-555-0456',
  address: '456 Oak Ave, Hometown, ST 54321'
};

describe('Student Handlers', () => {
  beforeEach(async () => {
    await createDB();
    // Create students table since schema file is not available
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        student_id VARCHAR(50) NOT NULL UNIQUE,
        date_of_birth DATE NOT NULL,
        grade_level INTEGER NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone_number VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
  });

  afterEach(resetDB);

  describe('createStudent', () => {
    it('should create a student successfully', async () => {
      const result = await createStudent(testStudentInput);

      // Verify returned data
      expect(result.firstName).toEqual('John');
      expect(result.lastName).toEqual('Doe');
      expect(result.studentId).toEqual('STU001');
      expect(result.dateOfBirth).toBeInstanceOf(Date);
      expect(result.dateOfBirth.toISOString().split('T')[0]).toEqual('2010-05-15');
      expect(result.gradeLevel).toEqual(8);
      expect(result.email).toEqual('john.doe@school.edu');
      expect(result.phoneNumber).toEqual('+1-555-0123');
      expect(result.address).toEqual('123 Main St, Anytown, ST 12345');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should save student to database', async () => {
      const result = await createStudent(testStudentInput);

      // Verify in database
      const students = await db.execute(sql`
        SELECT * FROM students WHERE id = ${result.id}
      `);

      expect(students.rows).toHaveLength(1);
      const student = students.rows[0] as any;
      expect(student.first_name).toEqual('John');
      expect(student.last_name).toEqual('Doe');
      expect(student.student_id).toEqual('STU001');
      expect(student.email).toEqual('john.doe@school.edu');
      expect(student.grade_level).toEqual(8);
    });

    it('should handle date input as string', async () => {
      const result = await createStudent(testStudentInput);
      
      expect(result.dateOfBirth).toBeInstanceOf(Date);
      expect(result.dateOfBirth.getFullYear()).toEqual(2010);
      expect(result.dateOfBirth.getMonth()).toEqual(4); // May is month 4 (0-indexed)
      expect(result.dateOfBirth.getDate()).toEqual(15);
    });

    it('should enforce unique constraints', async () => {
      await createStudent(testStudentInput);

      // Try to create another student with same studentId
      const duplicateInput = { ...testStudentInput, email: 'different@email.com' };
      
      await expect(createStudent(duplicateInput)).rejects.toThrow();
    });

    it('should enforce email uniqueness', async () => {
      await createStudent(testStudentInput);

      // Try to create another student with same email
      const duplicateInput = { ...testStudentInput, studentId: 'DIFFERENT' };
      
      await expect(createStudent(duplicateInput)).rejects.toThrow();
    });
  });

  describe('getStudents', () => {
    it('should return empty array when no students exist', async () => {
      const result = await getStudents();
      expect(result).toEqual([]);
    });

    it('should return all students', async () => {
      await createStudent(testStudentInput);
      await createStudent(testStudentInput2);

      const result = await getStudents();
      
      expect(result).toHaveLength(2);
      // Results are ordered by created_at DESC, so Jane should come first
      expect(result[0].firstName).toEqual('Jane');
      expect(result[1].firstName).toEqual('John');
    });

    it('should return students with all required fields', async () => {
      await createStudent(testStudentInput);

      const result = await getStudents();
      const student = result[0];

      expect(student.id).toBeDefined();
      expect(student.firstName).toBeDefined();
      expect(student.lastName).toBeDefined();
      expect(student.studentId).toBeDefined();
      expect(student.dateOfBirth).toBeInstanceOf(Date);
      expect(student.gradeLevel).toBeDefined();
      expect(student.email).toBeDefined();
      expect(student.phoneNumber).toBeDefined();
      expect(student.address).toBeDefined();
      expect(student.createdAt).toBeInstanceOf(Date);
      expect(student.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getStudentById', () => {
    it('should return null when student does not exist', async () => {
      const result = await getStudentById({ id: 999 });
      expect(result).toBeNull();
    });

    it('should return student when it exists', async () => {
      const created = await createStudent(testStudentInput);

      const result = await getStudentById({ id: created.id });
      
      expect(result).not.toBeNull();
      expect(result!.id).toEqual(created.id);
      expect(result!.firstName).toEqual('John');
      expect(result!.lastName).toEqual('Doe');
      expect(result!.studentId).toEqual('STU001');
      expect(result!.email).toEqual('john.doe@school.edu');
    });

    it('should return student with correct date types', async () => {
      const created = await createStudent(testStudentInput);

      const result = await getStudentById({ id: created.id });
      
      expect(result!.dateOfBirth).toBeInstanceOf(Date);
      expect(result!.createdAt).toBeInstanceOf(Date);
      expect(result!.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('updateStudent', () => {
    it('should update student with partial data', async () => {
      const created = await createStudent(testStudentInput);

      const updateInput: UpdateStudentInput = {
        id: created.id,
        firstName: 'Johnny',
        gradeLevel: 9
      };

      const result = await updateStudent(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.firstName).toEqual('Johnny');
      expect(result.lastName).toEqual('Doe'); // Should remain unchanged
      expect(result.gradeLevel).toEqual(9);
      expect(result.email).toEqual('john.doe@school.edu'); // Should remain unchanged
      expect(result.updatedAt.getTime()).toBeGreaterThan(result.createdAt.getTime());
    });

    it('should update all fields when provided', async () => {
      const created = await createStudent(testStudentInput);

      const updateInput: UpdateStudentInput = {
        id: created.id,
        firstName: 'Johnny',
        lastName: 'Johnson',
        studentId: 'STU001-UPDATED',
        dateOfBirth: '2010-06-20',
        gradeLevel: 10,
        email: 'johnny.johnson@school.edu',
        phoneNumber: '+1-555-9999',
        address: 'New Address 789'
      };

      const result = await updateStudent(updateInput);

      expect(result.firstName).toEqual('Johnny');
      expect(result.lastName).toEqual('Johnson');
      expect(result.studentId).toEqual('STU001-UPDATED');
      expect(result.dateOfBirth.toISOString().split('T')[0]).toEqual('2010-06-20');
      expect(result.gradeLevel).toEqual(10);
      expect(result.email).toEqual('johnny.johnson@school.edu');
      expect(result.phoneNumber).toEqual('+1-555-9999');
      expect(result.address).toEqual('New Address 789');
    });

    it('should save changes to database', async () => {
      const created = await createStudent(testStudentInput);

      await updateStudent({
        id: created.id,
        firstName: 'Updated Name'
      });

      // Verify in database
      const updated = await db.execute(sql`
        SELECT * FROM students WHERE id = ${created.id}
      `);

      const row = updated.rows[0] as any;
      expect(row.first_name).toEqual('Updated Name');
    });

    it('should throw error when student does not exist', async () => {
      const updateInput: UpdateStudentInput = {
        id: 999,
        firstName: 'Non-existent'
      };

      await expect(updateStudent(updateInput)).rejects.toThrow(/Student with ID 999 not found/i);
    });

    it('should handle date updates correctly', async () => {
      const created = await createStudent(testStudentInput);

      const result = await updateStudent({
        id: created.id,
        dateOfBirth: '2011-12-25'
      });

      expect(result.dateOfBirth).toBeInstanceOf(Date);
      expect(result.dateOfBirth.toISOString().split('T')[0]).toEqual('2011-12-25');
    });
  });

  describe('deleteStudent', () => {
    it('should delete existing student', async () => {
      const created = await createStudent(testStudentInput);

      const result = await deleteStudent({ id: created.id });
      
      expect(result).toBe(true);

      // Verify student is deleted
      const deleted = await getStudentById({ id: created.id });
      expect(deleted).toBeNull();
    });

    it('should return false when student does not exist', async () => {
      const result = await deleteStudent({ id: 999 });
      expect(result).toBe(false);
    });

    it('should remove student from database', async () => {
      const created = await createStudent(testStudentInput);

      await deleteStudent({ id: created.id });

      // Verify in database
      const students = await db.execute(sql`
        SELECT * FROM students WHERE id = ${created.id}
      `);

      expect(students.rows).toHaveLength(0);
    });
  });

  describe('Integration tests', () => {
    it('should handle full CRUD cycle', async () => {
      // Create
      const created = await createStudent(testStudentInput);
      expect(created.firstName).toEqual('John');

      // Read
      const fetched = await getStudentById({ id: created.id });
      expect(fetched!.firstName).toEqual('John');

      // Update
      const updated = await updateStudent({
        id: created.id,
        firstName: 'Johnny'
      });
      expect(updated.firstName).toEqual('Johnny');

      // Verify update
      const refetched = await getStudentById({ id: created.id });
      expect(refetched!.firstName).toEqual('Johnny');

      // Delete
      const deleted = await deleteStudent({ id: created.id });
      expect(deleted).toBe(true);

      // Verify deletion
      const final = await getStudentById({ id: created.id });
      expect(final).toBeNull();
    });

    it('should handle multiple students operations', async () => {
      // Create multiple students
      const student1 = await createStudent(testStudentInput);
      const student2 = await createStudent(testStudentInput2);

      // Verify all exist
      const allStudents = await getStudents();
      expect(allStudents).toHaveLength(2);

      // Update one
      await updateStudent({
        id: student1.id,
        firstName: 'Updated John'
      });

      // Delete another
      await deleteStudent({ id: student2.id });

      // Verify final state
      const finalStudents = await getStudents();
      expect(finalStudents).toHaveLength(1);
      expect(finalStudents[0].firstName).toEqual('Updated John');
    });
  });
});