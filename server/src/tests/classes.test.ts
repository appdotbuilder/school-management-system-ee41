import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { type CreateClassInput, type UpdateClassInput } from '../schema';
import { createClass, getClasses, getClassById, updateClass, deleteClass } from '../handlers/classes';

const testClassInput: CreateClassInput = {
  className: 'Math 101 - Section A',
  classCode: 'MATH101A',
  courseId: 1,
  teacherId: 1,
  academicYear: '2024-2025',
  semester: 'Fall'
};

describe('classes handlers', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  describe('createClass', () => {
    it('should create a class successfully', async () => {
      const result = await createClass(testClassInput);

      expect(result.className).toEqual('Math 101 - Section A');
      expect(result.classCode).toEqual('MATH101A');
      expect(result.courseId).toEqual(1);
      expect(result.teacherId).toEqual(1);
      expect(result.academicYear).toEqual('2024-2025');
      expect(result.semester).toEqual('Fall');
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should save class to database and be retrievable', async () => {
      const result = await createClass(testClassInput);

      const retrieved = await getClassById({ id: result.id });

      expect(retrieved).not.toBeNull();
      expect(retrieved!.className).toEqual('Math 101 - Section A');
      expect(retrieved!.classCode).toEqual('MATH101A');
      expect(retrieved!.courseId).toEqual(1);
      expect(retrieved!.teacherId).toEqual(1);
    });

    it('should throw error for duplicate class code', async () => {
      await createClass(testClassInput);
      
      await expect(createClass(testClassInput)).rejects.toThrow(/duplicate key value/i);
    });
  });

  describe('getClasses', () => {
    it('should return empty array when no classes exist', async () => {
      const result = await getClasses();
      expect(result).toEqual([]);
    });

    it('should return all classes', async () => {
      const class1 = await createClass(testClassInput);
      const class2Input = {
        ...testClassInput,
        className: 'Math 101 - Section B',
        classCode: 'MATH101B'
      };
      const class2 = await createClass(class2Input);

      const result = await getClasses();

      expect(result).toHaveLength(2);
      expect(result.find(c => c.id === class1.id)).toBeDefined();
      expect(result.find(c => c.id === class2.id)).toBeDefined();
    });

    it('should return classes with all required fields', async () => {
      await createClass(testClassInput);

      const result = await getClasses();

      expect(result).toHaveLength(1);
      const classRecord = result[0];
      expect(classRecord.id).toBeDefined();
      expect(classRecord.className).toEqual('Math 101 - Section A');
      expect(classRecord.classCode).toEqual('MATH101A');
      expect(classRecord.courseId).toEqual(1);
      expect(classRecord.teacherId).toEqual(1);
      expect(classRecord.academicYear).toEqual('2024-2025');
      expect(classRecord.semester).toEqual('Fall');
      expect(classRecord.createdAt).toBeInstanceOf(Date);
      expect(classRecord.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getClassById', () => {
    it('should return null for non-existent class', async () => {
      const result = await getClassById({ id: 99999 });
      expect(result).toBeNull();
    });

    it('should return class by ID', async () => {
      const createdClass = await createClass(testClassInput);

      const result = await getClassById({ id: createdClass.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(createdClass.id);
      expect(result!.className).toEqual('Math 101 - Section A');
      expect(result!.classCode).toEqual('MATH101A');
      expect(result!.courseId).toEqual(1);
      expect(result!.teacherId).toEqual(1);
    });
  });

  describe('updateClass', () => {
    it('should update class successfully', async () => {
      const createdClass = await createClass(testClassInput);

      const updateInput: UpdateClassInput = {
        id: createdClass.id,
        className: 'Updated Math Class',
        academicYear: '2025-2026'
      };

      const result = await updateClass(updateInput);

      expect(result.id).toEqual(createdClass.id);
      expect(result.className).toEqual('Updated Math Class');
      expect(result.classCode).toEqual('MATH101A'); // Should remain unchanged
      expect(result.academicYear).toEqual('2025-2026');
      expect(result.semester).toEqual('Fall'); // Should remain unchanged
      expect(result.updatedAt).not.toEqual(createdClass.updatedAt);
    });

    it('should save updated class to database', async () => {
      const createdClass = await createClass(testClassInput);

      await updateClass({
        id: createdClass.id,
        className: 'Updated Math Class'
      });

      const retrieved = await getClassById({ id: createdClass.id });
      expect(retrieved!.className).toEqual('Updated Math Class');
    });

    it('should throw error for non-existent class', async () => {
      const updateInput: UpdateClassInput = {
        id: 99999,
        className: 'Non-existent Class'
      };

      await expect(updateClass(updateInput)).rejects.toThrow(/not found/i);
    });

    it('should handle partial updates', async () => {
      const createdClass = await createClass(testClassInput);

      const result = await updateClass({
        id: createdClass.id,
        semester: 'Spring'
      });

      expect(result.semester).toEqual('Spring');
      expect(result.className).toEqual('Math 101 - Section A'); // Should remain unchanged
    });
  });

  describe('deleteClass', () => {
    it('should delete class successfully', async () => {
      const createdClass = await createClass(testClassInput);

      const result = await deleteClass({ id: createdClass.id });

      expect(result).toBe(true);

      // Verify class is deleted from database
      const retrieved = await getClassById({ id: createdClass.id });
      expect(retrieved).toBeNull();
    });

    it('should return false for non-existent class', async () => {
      const result = await deleteClass({ id: 99999 });
      expect(result).toBe(false);
    });

    it('should not affect other classes', async () => {
      const class1 = await createClass(testClassInput);
      const class2 = await createClass({
        ...testClassInput,
        className: 'Math 101 - Section B',
        classCode: 'MATH101B'
      });

      await deleteClass({ id: class1.id });

      const remainingClasses = await getClasses();
      expect(remainingClasses).toHaveLength(1);
      expect(remainingClasses[0].id).toEqual(class2.id);
    });
  });
});