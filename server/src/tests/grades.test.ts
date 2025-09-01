import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { type CreateGradeInput, type UpdateGradeInput } from '../schema';
import { 
  createGrade, 
  getGrades, 
  getGradeById, 
  getGradesByStudentId, 
  getGradesByClassId, 
  updateGrade, 
  deleteGrade,
  resetGradeStorage 
} from '../handlers/grades';

// Test data
const testGradeInput: CreateGradeInput = {
  studentId: 1,
  classId: 1,
  gradeValue: 'A',
  assignedDate: new Date('2024-01-15'),
  notes: 'Excellent performance'
};

describe('grades handlers', () => {
  beforeEach(() => {
    resetGradeStorage();
  });

  afterEach(() => {
    resetGradeStorage();
  });

  describe('createGrade', () => {
    it('should create a grade successfully', async () => {
      const result = await createGrade(testGradeInput);

      expect(result.id).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
      expect(result.studentId).toEqual(1);
      expect(result.classId).toEqual(1);
      expect(result.gradeValue).toEqual('A');
      expect(result.assignedDate).toBeInstanceOf(Date);
      expect(result.assignedDate.toDateString()).toEqual(new Date('2024-01-15').toDateString());
      expect(result.notes).toEqual('Excellent performance');
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should create grade with null notes', async () => {
      const inputWithoutNotes: CreateGradeInput = {
        studentId: 1,
        classId: 1,
        gradeValue: 'B+',
        assignedDate: new Date('2024-01-20')
      };

      const result = await createGrade(inputWithoutNotes);

      expect(result.notes).toBeNull();
      expect(result.gradeValue).toEqual('B+');
    });

    it('should assign incremental IDs to new grades', async () => {
      const grade1 = await createGrade(testGradeInput);
      const grade2 = await createGrade({
        ...testGradeInput,
        gradeValue: 'B'
      });

      expect(grade1.id).toEqual(1);
      expect(grade2.id).toEqual(2);
    });

    it('should handle date conversion correctly', async () => {
      const inputWithStringDate: CreateGradeInput = {
        ...testGradeInput,
        assignedDate: '2024-02-10'
      };

      const result = await createGrade(inputWithStringDate);

      expect(result.assignedDate).toBeInstanceOf(Date);
      expect(result.assignedDate.toDateString()).toEqual(new Date('2024-02-10').toDateString());
    });
  });

  describe('getGrades', () => {
    it('should return empty array when no grades exist', async () => {
      const result = await getGrades();
      expect(result).toEqual([]);
    });

    it('should return all grades', async () => {
      await createGrade(testGradeInput);
      await createGrade({
        ...testGradeInput,
        studentId: 2,
        gradeValue: 'B',
        assignedDate: new Date('2024-01-20'),
        notes: 'Good work'
      });

      const result = await getGrades();

      expect(result).toHaveLength(2);
      expect(result[0].gradeValue).toEqual('A');
      expect(result[1].gradeValue).toEqual('B');
      expect(result[0].studentId).toEqual(1);
      expect(result[1].studentId).toEqual(2);
    });

    it('should return independent copies of grades', async () => {
      await createGrade(testGradeInput);
      const grades1 = await getGrades();
      const grades2 = await getGrades();

      expect(grades1).not.toBe(grades2); // Different array references
      expect(grades1).toEqual(grades2); // Same content
    });
  });

  describe('getGradeById', () => {
    it('should return null for non-existent grade', async () => {
      const result = await getGradeById({ id: 99999 });
      expect(result).toBeNull();
    });

    it('should return grade by ID', async () => {
      const createdGrade = await createGrade(testGradeInput);
      const result = await getGradeById({ id: createdGrade.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(createdGrade.id);
      expect(result!.gradeValue).toEqual('A');
      expect(result!.studentId).toEqual(1);
      expect(result!.classId).toEqual(1);
      expect(result!.assignedDate).toBeInstanceOf(Date);
      expect(result!.createdAt).toBeInstanceOf(Date);
      expect(result!.updatedAt).toBeInstanceOf(Date);
    });

    it('should return correct grade when multiple exist', async () => {
      const grade1 = await createGrade(testGradeInput);
      const grade2 = await createGrade({
        ...testGradeInput,
        gradeValue: 'B+'
      });

      const result = await getGradeById({ id: grade2.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(grade2.id);
      expect(result!.gradeValue).toEqual('B+');
    });
  });

  describe('getGradesByStudentId', () => {
    it('should return empty array for student with no grades', async () => {
      const result = await getGradesByStudentId({ id: 999 });
      expect(result).toEqual([]);
    });

    it('should return all grades for a student', async () => {
      // Create grades for student 1
      await createGrade(testGradeInput);
      await createGrade({
        ...testGradeInput,
        gradeValue: 'B+',
        assignedDate: new Date('2024-01-25')
      });

      // Create grade for student 2
      await createGrade({
        ...testGradeInput,
        studentId: 2,
        gradeValue: 'A-'
      });

      const result = await getGradesByStudentId({ id: 1 });

      expect(result).toHaveLength(2);
      result.forEach(grade => {
        expect(grade.studentId).toEqual(1);
        expect(grade.assignedDate).toBeInstanceOf(Date);
      });
      expect(result[0].gradeValue).toEqual('A');
      expect(result[1].gradeValue).toEqual('B+');
    });

    it('should not return grades from other students', async () => {
      await createGrade({ ...testGradeInput, studentId: 1 });
      await createGrade({ ...testGradeInput, studentId: 2 });

      const result = await getGradesByStudentId({ id: 1 });

      expect(result).toHaveLength(1);
      expect(result[0].studentId).toEqual(1);
    });
  });

  describe('getGradesByClassId', () => {
    it('should return empty array for class with no grades', async () => {
      const result = await getGradesByClassId({ id: 999 });
      expect(result).toEqual([]);
    });

    it('should return all grades for a class', async () => {
      // Create grades for class 1
      await createGrade(testGradeInput);
      await createGrade({
        ...testGradeInput,
        studentId: 2,
        gradeValue: 'B'
      });

      // Create grade for class 2
      await createGrade({
        ...testGradeInput,
        classId: 2,
        gradeValue: 'A-'
      });

      const result = await getGradesByClassId({ id: 1 });

      expect(result).toHaveLength(2);
      result.forEach(grade => {
        expect(grade.classId).toEqual(1);
        expect(grade.assignedDate).toBeInstanceOf(Date);
      });
      expect(result[0].gradeValue).toEqual('A');
      expect(result[1].gradeValue).toEqual('B');
    });

    it('should not return grades from other classes', async () => {
      await createGrade({ ...testGradeInput, classId: 1 });
      await createGrade({ ...testGradeInput, classId: 2 });

      const result = await getGradesByClassId({ id: 1 });

      expect(result).toHaveLength(1);
      expect(result[0].classId).toEqual(1);
    });
  });

  describe('updateGrade', () => {
    it('should update grade successfully', async () => {
      const createdGrade = await createGrade(testGradeInput);
      
      // Wait a moment to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateInput: UpdateGradeInput = {
        id: createdGrade.id,
        gradeValue: 'A-',
        notes: 'Very good work'
      };

      const result = await updateGrade(updateInput);

      expect(result.id).toEqual(createdGrade.id);
      expect(result.gradeValue).toEqual('A-');
      expect(result.notes).toEqual('Very good work');
      expect(result.studentId).toEqual(1); // Should remain unchanged
      expect(result.classId).toEqual(1); // Should remain unchanged
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt.getTime()).toBeGreaterThan(result.createdAt.getTime());
    });

    it('should update only specified fields', async () => {
      const createdGrade = await createGrade(testGradeInput);
      
      const updateInput: UpdateGradeInput = {
        id: createdGrade.id,
        gradeValue: 'B+'
      };

      const result = await updateGrade(updateInput);

      expect(result.gradeValue).toEqual('B+');
      expect(result.notes).toEqual('Excellent performance'); // Should remain unchanged
      expect(result.studentId).toEqual(1); // Should remain unchanged
    });

    it('should update all fields when provided', async () => {
      const createdGrade = await createGrade(testGradeInput);
      
      const updateInput: UpdateGradeInput = {
        id: createdGrade.id,
        studentId: 3,
        classId: 3,
        gradeValue: 'C+',
        assignedDate: new Date('2024-02-01'),
        notes: 'Needs improvement'
      };

      const result = await updateGrade(updateInput);

      expect(result.studentId).toEqual(3);
      expect(result.classId).toEqual(3);
      expect(result.gradeValue).toEqual('C+');
      expect(result.assignedDate.toDateString()).toEqual(new Date('2024-02-01').toDateString());
      expect(result.notes).toEqual('Needs improvement');
    });

    it('should handle date string conversion in update', async () => {
      const createdGrade = await createGrade(testGradeInput);
      
      const updateInput: UpdateGradeInput = {
        id: createdGrade.id,
        assignedDate: '2024-03-15'
      };

      const result = await updateGrade(updateInput);

      expect(result.assignedDate).toBeInstanceOf(Date);
      expect(result.assignedDate.toDateString()).toEqual(new Date('2024-03-15').toDateString());
    });

    it('should throw error for non-existent grade', async () => {
      const updateInput: UpdateGradeInput = {
        id: 99999,
        gradeValue: 'A'
      };

      expect(updateGrade(updateInput)).rejects.toThrow(/Grade with ID 99999 does not exist/i);
    });

    it('should preserve original createdAt timestamp', async () => {
      const createdGrade = await createGrade(testGradeInput);
      const originalCreatedAt = createdGrade.createdAt;
      
      // Wait a moment to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateInput: UpdateGradeInput = {
        id: createdGrade.id,
        gradeValue: 'A-'
      };

      const result = await updateGrade(updateInput);

      expect(result.createdAt).toEqual(originalCreatedAt);
    });
  });

  describe('deleteGrade', () => {
    it('should delete grade successfully', async () => {
      const createdGrade = await createGrade(testGradeInput);
      
      const result = await deleteGrade({ id: createdGrade.id });
      expect(result).toBe(true);

      // Verify grade is deleted
      const deletedGrade = await getGradeById({ id: createdGrade.id });
      expect(deletedGrade).toBeNull();
    });

    it('should return false for non-existent grade', async () => {
      const result = await deleteGrade({ id: 99999 });
      expect(result).toBe(false);
    });

    it('should not affect other grades when deleting one grade', async () => {
      const grade1 = await createGrade(testGradeInput);
      const grade2 = await createGrade({
        ...testGradeInput,
        gradeValue: 'B',
        assignedDate: new Date('2024-01-25')
      });

      await deleteGrade({ id: grade1.id });

      // Verify only the target grade was deleted
      const remainingGrade = await getGradeById({ id: grade2.id });
      expect(remainingGrade).not.toBeNull();
      expect(remainingGrade!.gradeValue).toEqual('B');

      // Verify total count decreased
      const allGrades = await getGrades();
      expect(allGrades).toHaveLength(1);
    });

    it('should handle deletion from middle of list', async () => {
      const grade1 = await createGrade({ ...testGradeInput, gradeValue: 'A' });
      const grade2 = await createGrade({ ...testGradeInput, gradeValue: 'B' });
      const grade3 = await createGrade({ ...testGradeInput, gradeValue: 'C' });

      await deleteGrade({ id: grade2.id });

      const remainingGrades = await getGrades();
      expect(remainingGrades).toHaveLength(2);
      expect(remainingGrades[0].gradeValue).toEqual('A');
      expect(remainingGrades[1].gradeValue).toEqual('C');
    });
  });
});