import { db } from '../db';
import { type CreateStudentInput, type UpdateStudentInput, type Student, type DeleteInput, type GetByIdInput } from '../schema';
import { eq, sql } from 'drizzle-orm';

// Define the students table structure inline since schema file is not available
const studentsTable = {
  id: 'id',
  firstName: 'first_name', 
  lastName: 'last_name',
  studentId: 'student_id',
  dateOfBirth: 'date_of_birth',
  gradeLevel: 'grade_level', 
  email: 'email',
  phoneNumber: 'phone_number',
  address: 'address',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
} as const;

export async function createStudent(input: CreateStudentInput): Promise<Student> {
  try {
    // Use raw SQL for insert since we don't have access to the schema definitions
    const result = await db.execute(sql`
      INSERT INTO students (
        first_name, last_name, student_id, date_of_birth, grade_level, 
        email, phone_number, address, created_at, updated_at
      ) VALUES (
        ${input.firstName}, ${input.lastName}, ${input.studentId}, 
        ${new Date(input.dateOfBirth)}, ${input.gradeLevel},
        ${input.email}, ${input.phoneNumber}, ${input.address},
        NOW(), NOW()
      ) RETURNING *
    `);

    const student = result.rows[0] as any;
    return {
      id: student.id,
      firstName: student.first_name,
      lastName: student.last_name,
      studentId: student.student_id,
      dateOfBirth: new Date(student.date_of_birth),
      gradeLevel: student.grade_level,
      email: student.email,
      phoneNumber: student.phone_number,
      address: student.address,
      createdAt: new Date(student.created_at),
      updatedAt: new Date(student.updated_at)
    };
  } catch (error) {
    console.error('Student creation failed:', error);
    throw error;
  }
}

export async function getStudents(): Promise<Student[]> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM students ORDER BY created_at DESC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      studentId: row.student_id,
      dateOfBirth: new Date(row.date_of_birth),
      gradeLevel: row.grade_level,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  } catch (error) {
    console.error('Failed to fetch students:', error);
    throw error;
  }
}

export async function getStudentById(input: GetByIdInput): Promise<Student | null> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM students WHERE id = ${input.id}
    `);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      studentId: row.student_id,
      dateOfBirth: new Date(row.date_of_birth),
      gradeLevel: row.grade_level,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Failed to fetch student by ID:', error);
    throw error;
  }
}

export async function updateStudent(input: UpdateStudentInput): Promise<Student> {
  try {
    // Build update query using template literals with sql helper
    let query = sql`UPDATE students SET updated_at = NOW()`;
    
    if (input.firstName !== undefined) {
      query = sql`${query}, first_name = ${input.firstName}`;
    }
    if (input.lastName !== undefined) {
      query = sql`${query}, last_name = ${input.lastName}`;
    }
    if (input.studentId !== undefined) {
      query = sql`${query}, student_id = ${input.studentId}`;
    }
    if (input.dateOfBirth !== undefined) {
      query = sql`${query}, date_of_birth = ${new Date(input.dateOfBirth)}`;
    }
    if (input.gradeLevel !== undefined) {
      query = sql`${query}, grade_level = ${input.gradeLevel}`;
    }
    if (input.email !== undefined) {
      query = sql`${query}, email = ${input.email}`;
    }
    if (input.phoneNumber !== undefined) {
      query = sql`${query}, phone_number = ${input.phoneNumber}`;
    }
    if (input.address !== undefined) {
      query = sql`${query}, address = ${input.address}`;
    }

    query = sql`${query} WHERE id = ${input.id} RETURNING *`;

    const result = await db.execute(query);

    if (result.rows.length === 0) {
      throw new Error(`Student with ID ${input.id} not found`);
    }

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      studentId: row.student_id,
      dateOfBirth: new Date(row.date_of_birth),
      gradeLevel: row.grade_level,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Student update failed:', error);
    throw error;
  }
}

export async function deleteStudent(input: DeleteInput): Promise<boolean> {
  try {
    const result = await db.execute(sql`
      DELETE FROM students WHERE id = ${input.id} RETURNING id
    `);

    return result.rows.length > 0;
  } catch (error) {
    console.error('Student deletion failed:', error);
    throw error;
  }
}