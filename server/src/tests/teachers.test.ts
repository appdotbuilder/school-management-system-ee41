import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { type CreateTeacherInput, type UpdateTeacherInput } from '../schema';
import { createTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher } from '../handlers/teachers';
import { sql } from 'drizzle-orm';

// Test input with all required fields
const testTeacherInput: CreateTeacherInput = {
  firstName: 'John',
  lastName: 'Smith',
  employeeId: 'EMP001',
  email: 'john.smith@school.edu',
  phoneNumber: '+1-555-123-4567',
  subjectTaught: 'Mathematics'
};

describe('Teacher Handlers', () => {
  beforeEach(async () => {
    await resetDB();
    // Create the teachers table since schema is empty
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS teachers (
        id SERIAL PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        employee_id TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        phone_number TEXT NOT NULL,
        subject_taught TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
  });
  afterEach(resetDB);

  describe('createTeacher', () => {
    it('should create a teacher with all required fields', async () => {
      const result = await createTeacher(testTeacherInput);

      expect(result.firstName).toEqual('John');
      expect(result.lastName).toEqual('Smith');
      expect(result.employeeId).toEqual('EMP001');
      expect(result.email).toEqual('john.smith@school.edu');
      expect(result.phoneNumber).toEqual('+1-555-123-4567');
      expect(result.subjectTaught).toEqual('Mathematics');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should save teacher to database', async () => {
      const result = await createTeacher(testTeacherInput);

      const queryResult = await db.execute(sql`
        SELECT * FROM teachers WHERE id = ${result.id}
      `);

      expect(queryResult.rows).toHaveLength(1);
      const teacher = queryResult.rows[0] as any;
      expect(teacher.first_name).toEqual('John');
      expect(teacher.last_name).toEqual('Smith');
      expect(teacher.employee_id).toEqual('EMP001');
      expect(teacher.email).toEqual('john.smith@school.edu');
      expect(teacher.phone_number).toEqual('+1-555-123-4567');
      expect(teacher.subject_taught).toEqual('Mathematics');
    });

    it('should throw error for duplicate employee ID', async () => {
      await createTeacher(testTeacherInput);
      
      const duplicateInput = {
        ...testTeacherInput,
        email: 'different@email.com'
      };

      await expect(createTeacher(duplicateInput)).rejects.toThrow(/unique/i);
    });

    it('should throw error for duplicate email', async () => {
      await createTeacher(testTeacherInput);
      
      const duplicateInput = {
        ...testTeacherInput,
        employeeId: 'EMP002'
      };

      await expect(createTeacher(duplicateInput)).rejects.toThrow(/unique/i);
    });
  });

  describe('getTeachers', () => {
    it('should return empty array when no teachers exist', async () => {
      const result = await getTeachers();
      expect(result).toHaveLength(0);
    });

    it('should return all teachers', async () => {
      const teacher1 = await createTeacher(testTeacherInput);
      const teacher2Input = {
        ...testTeacherInput,
        firstName: 'Jane',
        lastName: 'Doe',
        employeeId: 'EMP002',
        email: 'jane.doe@school.edu',
        subjectTaught: 'English'
      };
      const teacher2 = await createTeacher(teacher2Input);

      const result = await getTeachers();

      expect(result).toHaveLength(2);
      expect(result.find(t => t.id === teacher1.id)).toBeDefined();
      expect(result.find(t => t.id === teacher2.id)).toBeDefined();
    });

    it('should return teachers with correct data types', async () => {
      await createTeacher(testTeacherInput);

      const result = await getTeachers();

      expect(result).toHaveLength(1);
      const teacher = result[0];
      expect(typeof teacher.id).toBe('number');
      expect(typeof teacher.firstName).toBe('string');
      expect(typeof teacher.lastName).toBe('string');
      expect(typeof teacher.employeeId).toBe('string');
      expect(typeof teacher.email).toBe('string');
      expect(typeof teacher.phoneNumber).toBe('string');
      expect(typeof teacher.subjectTaught).toBe('string');
      expect(teacher.createdAt).toBeInstanceOf(Date);
      expect(teacher.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getTeacherById', () => {
    it('should return null for non-existent teacher', async () => {
      const result = await getTeacherById({ id: 999 });
      expect(result).toBeNull();
    });

    it('should return teacher by ID', async () => {
      const created = await createTeacher(testTeacherInput);

      const result = await getTeacherById({ id: created.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(created.id);
      expect(result!.firstName).toEqual('John');
      expect(result!.lastName).toEqual('Smith');
      expect(result!.employeeId).toEqual('EMP001');
      expect(result!.email).toEqual('john.smith@school.edu');
      expect(result!.phoneNumber).toEqual('+1-555-123-4567');
      expect(result!.subjectTaught).toEqual('Mathematics');
    });
  });

  describe('updateTeacher', () => {
    it('should update all teacher fields', async () => {
      const created = await createTeacher(testTeacherInput);

      const updateInput: UpdateTeacherInput = {
        id: created.id,
        firstName: 'Jane',
        lastName: 'Doe',
        employeeId: 'EMP999',
        email: 'jane.doe@school.edu',
        phoneNumber: '+1-555-999-8888',
        subjectTaught: 'Science'
      };

      const result = await updateTeacher(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.firstName).toEqual('Jane');
      expect(result.lastName).toEqual('Doe');
      expect(result.employeeId).toEqual('EMP999');
      expect(result.email).toEqual('jane.doe@school.edu');
      expect(result.phoneNumber).toEqual('+1-555-999-8888');
      expect(result.subjectTaught).toEqual('Science');
      expect(result.updatedAt.getTime()).toBeGreaterThan(result.createdAt.getTime());
    });

    it('should update only provided fields', async () => {
      const created = await createTeacher(testTeacherInput);

      const updateInput: UpdateTeacherInput = {
        id: created.id,
        firstName: 'Jane',
        subjectTaught: 'Science'
      };

      const result = await updateTeacher(updateInput);

      expect(result.firstName).toEqual('Jane');
      expect(result.lastName).toEqual('Smith'); // Unchanged
      expect(result.employeeId).toEqual('EMP001'); // Unchanged
      expect(result.email).toEqual('john.smith@school.edu'); // Unchanged
      expect(result.phoneNumber).toEqual('+1-555-123-4567'); // Unchanged
      expect(result.subjectTaught).toEqual('Science');
    });

    it('should throw error for non-existent teacher', async () => {
      const updateInput: UpdateTeacherInput = {
        id: 999,
        firstName: 'Jane'
      };

      await expect(updateTeacher(updateInput)).rejects.toThrow(/not found/i);
    });

    it('should update teacher in database', async () => {
      const created = await createTeacher(testTeacherInput);

      const updateInput: UpdateTeacherInput = {
        id: created.id,
        firstName: 'UpdatedName'
      };

      await updateTeacher(updateInput);

      const queryResult = await db.execute(sql`
        SELECT * FROM teachers WHERE id = ${created.id}
      `);

      expect(queryResult.rows).toHaveLength(1);
      const teacher = queryResult.rows[0] as any;
      expect(teacher.first_name).toEqual('UpdatedName');
      expect(teacher.last_name).toEqual('Smith'); // Unchanged
    });

    it('should handle unique constraint violations on update', async () => {
      const teacher1 = await createTeacher(testTeacherInput);
      const teacher2Input = {
        ...testTeacherInput,
        employeeId: 'EMP002',
        email: 'teacher2@school.edu'
      };
      await createTeacher(teacher2Input);

      const updateInput: UpdateTeacherInput = {
        id: teacher1.id,
        employeeId: 'EMP002' // Try to use existing employee ID
      };

      await expect(updateTeacher(updateInput)).rejects.toThrow(/unique/i);
    });
  });

  describe('deleteTeacher', () => {
    it('should delete existing teacher', async () => {
      const created = await createTeacher(testTeacherInput);

      const result = await deleteTeacher({ id: created.id });

      expect(result).toBe(true);

      // Verify teacher is deleted
      const queryResult = await db.execute(sql`
        SELECT * FROM teachers WHERE id = ${created.id}
      `);

      expect(queryResult.rows).toHaveLength(0);
    });

    it('should return false for non-existent teacher', async () => {
      const result = await deleteTeacher({ id: 999 });
      expect(result).toBe(false);
    });

    it('should not affect other teachers', async () => {
      const teacher1 = await createTeacher(testTeacherInput);
      const teacher2Input = {
        ...testTeacherInput,
        employeeId: 'EMP002',
        email: 'teacher2@school.edu'
      };
      const teacher2 = await createTeacher(teacher2Input);

      await deleteTeacher({ id: teacher1.id });

      // Verify teacher2 still exists
      const queryResult = await db.execute(sql`
        SELECT * FROM teachers WHERE id = ${teacher2.id}
      `);

      expect(queryResult.rows).toHaveLength(1);
      expect((queryResult.rows[0] as any).id).toEqual(teacher2.id);
    });
  });
});