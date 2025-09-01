import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import {
  createParent,
  getParents,
  getParentById,
  updateParent,
  deleteParent,
  linkParentToStudent,
  unlinkParentFromStudent,
  getStudentsByParentId,
  getParentsByStudentId
} from '../handlers/parents';
import { type CreateParentInput, type UpdateParentInput, type CreateParentStudentInput } from '../schema';

const testParentInput: CreateParentInput = {
  firstName: 'John',
  lastName: 'Smith',
  email: 'john.smith@example.com',
  phoneNumber: '555-123-4567',
  address: '123 Main St, Anytown, ST 12345'
};

// Helper function to create tables
const createTables = async () => {
  // Create parents table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS parents (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone_number VARCHAR(20) NOT NULL,
      address TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);

  // Create students table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      student_id VARCHAR(50) NOT NULL UNIQUE,
      date_of_birth DATE NOT NULL,
      grade_level INTEGER NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone_number VARCHAR(20) NOT NULL,
      address TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    )
  `);

  // Create parent_students table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS parent_students (
      id SERIAL PRIMARY KEY,
      parent_id INTEGER REFERENCES parents(id) NOT NULL,
      student_id INTEGER REFERENCES students(id) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW() NOT NULL,
      UNIQUE(parent_id, student_id)
    )
  `);
};

// Helper function to create a test student
const createTestStudent = async (studentId = 'STU001', email = 'alice.johnson@school.edu') => {
  const result = await db.execute(sql`
    INSERT INTO students (first_name, last_name, student_id, date_of_birth, grade_level, email, phone_number, address, created_at, updated_at)
    VALUES ('Alice', 'Johnson', ${studentId}, '2010-01-01', 8, ${email}, '555-987-6543', '456 Oak St', NOW(), NOW())
    RETURNING *
  `);
  return result.rows[0] as any;
};

describe('Parent Handlers', () => {
  beforeEach(async () => {
    await createDB();
    await createTables();
  });
  afterEach(resetDB);

  describe('createParent', () => {
    it('should create a parent successfully', async () => {
      const result = await createParent(testParentInput);

      expect(result.firstName).toEqual('John');
      expect(result.lastName).toEqual('Smith');
      expect(result.email).toEqual('john.smith@example.com');
      expect(result.phoneNumber).toEqual('555-123-4567');
      expect(result.address).toEqual('123 Main St, Anytown, ST 12345');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should save parent to database', async () => {
      const result = await createParent(testParentInput);

      const dbResult = await db.execute(sql`
        SELECT * FROM parents WHERE id = ${result.id}
      `);

      expect(dbResult.rows).toHaveLength(1);
      expect(dbResult.rows[0]).toMatchObject({
        first_name: 'John',
        email: 'john.smith@example.com'
      });
    });

    it('should throw error for duplicate email', async () => {
      await createParent(testParentInput);

      await expect(createParent(testParentInput)).rejects.toThrow(/unique|duplicate/i);
    });
  });

  describe('getParents', () => {
    it('should return empty array when no parents exist', async () => {
      const result = await getParents();
      expect(result).toEqual([]);
    });

    it('should return all parents', async () => {
      await createParent(testParentInput);
      await createParent({
        ...testParentInput,
        email: 'jane.doe@example.com',
        firstName: 'Jane',
        lastName: 'Doe'
      });

      const result = await getParents();

      expect(result).toHaveLength(2);
      expect(result[0].firstName).toEqual('Jane'); // Most recent first
      expect(result[1].firstName).toEqual('John');
    });
  });

  describe('getParentById', () => {
    it('should return null for non-existent parent', async () => {
      const result = await getParentById({ id: 999 });
      expect(result).toBeNull();
    });

    it('should return parent by ID', async () => {
      const created = await createParent(testParentInput);
      const result = await getParentById({ id: created.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(created.id);
      expect(result!.firstName).toEqual('John');
      expect(result!.email).toEqual('john.smith@example.com');
    });
  });

  describe('updateParent', () => {
    it('should update parent fields', async () => {
      const created = await createParent(testParentInput);

      const updateInput: UpdateParentInput = {
        id: created.id,
        firstName: 'Jonathan',
        email: 'jonathan.smith@example.com'
      };

      const result = await updateParent(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.firstName).toEqual('Jonathan');
      expect(result.lastName).toEqual('Smith'); // unchanged
      expect(result.email).toEqual('jonathan.smith@example.com');
      expect(result.phoneNumber).toEqual('555-123-4567'); // unchanged
      expect(result.updatedAt.getTime()).toBeGreaterThan(created.updatedAt.getTime());
    });

    it('should throw error for non-existent parent', async () => {
      const updateInput: UpdateParentInput = {
        id: 999,
        firstName: 'NonExistent'
      };

      await expect(updateParent(updateInput)).rejects.toThrow(/not found/i);
    });

    it('should update parent in database', async () => {
      const created = await createParent(testParentInput);

      await updateParent({
        id: created.id,
        firstName: 'Jonathan'
      });

      const dbResult = await db.execute(sql`
        SELECT * FROM parents WHERE id = ${created.id}
      `);

      expect(dbResult.rows[0]).toMatchObject({
        first_name: 'Jonathan'
      });
    });
  });

  describe('deleteParent', () => {
    it('should return false for non-existent parent', async () => {
      const result = await deleteParent({ id: 999 });
      expect(result).toBe(false);
    });

    it('should delete parent successfully', async () => {
      const created = await createParent(testParentInput);
      const result = await deleteParent({ id: created.id });

      expect(result).toBe(true);

      const dbResult = await db.execute(sql`
        SELECT * FROM parents WHERE id = ${created.id}
      `);

      expect(dbResult.rows).toHaveLength(0);
    });

    it('should delete parent-student relationships when deleting parent', async () => {
      // Create student first
      const student = await createTestStudent();

      // Create parent
      const parent = await createParent(testParentInput);

      // Link parent to student
      await linkParentToStudent({
        parentId: parent.id,
        studentId: student.id
      });

      // Delete parent
      await deleteParent({ id: parent.id });

      // Check that relationship was deleted
      const dbResult = await db.execute(sql`
        SELECT * FROM parent_students WHERE parent_id = ${parent.id}
      `);

      expect(dbResult.rows).toHaveLength(0);
    });
  });

  describe('linkParentToStudent', () => {
    it('should create parent-student relationship', async () => {
      // Create student
      const student = await createTestStudent();
      const parent = await createParent(testParentInput);

      const input: CreateParentStudentInput = {
        parentId: parent.id,
        studentId: student.id
      };

      const result = await linkParentToStudent(input);

      expect(result.parentId).toEqual(parent.id);
      expect(result.studentId).toEqual(student.id);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
    });

    it('should return existing relationship if already linked', async () => {
      // Create student
      const student = await createTestStudent();
      const parent = await createParent(testParentInput);

      const input: CreateParentStudentInput = {
        parentId: parent.id,
        studentId: student.id
      };

      const first = await linkParentToStudent(input);
      const second = await linkParentToStudent(input);

      expect(first.id).toEqual(second.id);
    });

    it('should throw error for invalid parent ID', async () => {
      const student = await createTestStudent();

      const input: CreateParentStudentInput = {
        parentId: 999,
        studentId: student.id
      };

      await expect(linkParentToStudent(input)).rejects.toThrow(/foreign key|violates/i);
    });
  });

  describe('unlinkParentFromStudent', () => {
    it('should return false if relationship does not exist', async () => {
      const result = await unlinkParentFromStudent({
        parentId: 999,
        studentId: 999
      });

      expect(result).toBe(false);
    });

    it('should remove parent-student relationship', async () => {
      // Create student
      const student = await createTestStudent();
      const parent = await createParent(testParentInput);

      // Link them first
      await linkParentToStudent({
        parentId: parent.id,
        studentId: student.id
      });

      // Now unlink
      const result = await unlinkParentFromStudent({
        parentId: parent.id,
        studentId: student.id
      });

      expect(result).toBe(true);

      // Verify relationship is gone
      const dbResult = await db.execute(sql`
        SELECT * FROM parent_students 
        WHERE parent_id = ${parent.id} AND student_id = ${student.id}
      `);

      expect(dbResult.rows).toHaveLength(0);
    });
  });

  describe('getStudentsByParentId', () => {
    it('should return empty array if parent has no students', async () => {
      const parent = await createParent(testParentInput);
      const result = await getStudentsByParentId({ id: parent.id });

      expect(result).toEqual([]);
    });

    it('should return students linked to parent', async () => {
      // Create students
      const student1 = await createTestStudent('STU001', 'alice.johnson@school.edu');
      const student2 = await createTestStudent('STU002', 'bob.johnson@school.edu');

      const parent = await createParent(testParentInput);

      // Link parent to both students
      await linkParentToStudent({ parentId: parent.id, studentId: student1.id });
      await linkParentToStudent({ parentId: parent.id, studentId: student2.id });

      const result = await getStudentsByParentId({ id: parent.id });

      expect(result).toHaveLength(2);
      expect(result.map(r => r.studentId).sort()).toEqual([student1.id, student2.id].sort());
    });
  });

  describe('getParentsByStudentId', () => {
    it('should return empty array if student has no parents', async () => {
      const student = await createTestStudent();
      const result = await getParentsByStudentId({ id: student.id });

      expect(result).toEqual([]);
    });

    it('should return parents linked to student', async () => {
      // Create student
      const student = await createTestStudent();

      // Create parents
      const parent1 = await createParent(testParentInput);
      const parent2 = await createParent({
        ...testParentInput,
        email: 'jane.smith@example.com',
        firstName: 'Jane'
      });

      // Link both parents to student
      await linkParentToStudent({ parentId: parent1.id, studentId: student.id });
      await linkParentToStudent({ parentId: parent2.id, studentId: student.id });

      const result = await getParentsByStudentId({ id: student.id });

      expect(result).toHaveLength(2);
      expect(result.map(r => r.parentId).sort()).toEqual([parent1.id, parent2.id].sort());
    });
  });
});