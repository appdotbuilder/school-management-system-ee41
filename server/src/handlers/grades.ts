import { type CreateGradeInput, type UpdateGradeInput, type Grade, type DeleteInput, type GetByIdInput } from '../schema';

// In-memory storage for demonstration (since schema is empty)
let gradeStorage: Grade[] = [];
let nextId = 1;

export async function createGrade(input: CreateGradeInput): Promise<Grade> {
  try {
    const newGrade: Grade = {
      id: nextId++,
      studentId: input.studentId,
      classId: input.classId,
      gradeValue: input.gradeValue,
      assignedDate: new Date(input.assignedDate),
      notes: input.notes || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    gradeStorage.push(newGrade);
    return newGrade;
  } catch (error) {
    console.error('Grade creation failed:', error);
    throw error;
  }
}

export async function getGrades(): Promise<Grade[]> {
  try {
    return [...gradeStorage];
  } catch (error) {
    console.error('Failed to fetch grades:', error);
    throw error;
  }
}

export async function getGradeById(input: GetByIdInput): Promise<Grade | null> {
  try {
    const grade = gradeStorage.find(g => g.id === input.id);
    return grade || null;
  } catch (error) {
    console.error('Failed to fetch grade by ID:', error);
    throw error;
  }
}

export async function getGradesByStudentId(input: GetByIdInput): Promise<Grade[]> {
  try {
    return gradeStorage.filter(g => g.studentId === input.id);
  } catch (error) {
    console.error('Failed to fetch grades by student ID:', error);
    throw error;
  }
}

export async function getGradesByClassId(input: GetByIdInput): Promise<Grade[]> {
  try {
    return gradeStorage.filter(g => g.classId === input.id);
  } catch (error) {
    console.error('Failed to fetch grades by class ID:', error);
    throw error;
  }
}

export async function updateGrade(input: UpdateGradeInput): Promise<Grade> {
  try {
    const gradeIndex = gradeStorage.findIndex(g => g.id === input.id);
    
    if (gradeIndex === -1) {
      throw new Error(`Grade with ID ${input.id} does not exist`);
    }

    const existingGrade = gradeStorage[gradeIndex];
    const updatedGrade: Grade = {
      ...existingGrade,
      studentId: input.studentId !== undefined ? input.studentId : existingGrade.studentId,
      classId: input.classId !== undefined ? input.classId : existingGrade.classId,
      gradeValue: input.gradeValue !== undefined ? input.gradeValue : existingGrade.gradeValue,
      assignedDate: input.assignedDate !== undefined ? new Date(input.assignedDate) : existingGrade.assignedDate,
      notes: input.notes !== undefined ? input.notes : existingGrade.notes,
      updatedAt: new Date()
    };

    gradeStorage[gradeIndex] = updatedGrade;
    return updatedGrade;
  } catch (error) {
    console.error('Grade update failed:', error);
    throw error;
  }
}

export async function deleteGrade(input: DeleteInput): Promise<boolean> {
  try {
    const gradeIndex = gradeStorage.findIndex(g => g.id === input.id);
    
    if (gradeIndex === -1) {
      return false;
    }

    gradeStorage.splice(gradeIndex, 1);
    return true;
  } catch (error) {
    console.error('Grade deletion failed:', error);
    throw error;
  }
}

// Helper function to reset storage for testing
export function resetGradeStorage(): void {
  gradeStorage = [];
  nextId = 1;
}