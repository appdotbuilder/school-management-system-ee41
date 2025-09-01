import { db } from '../db';
import { type CreateClassInput, type UpdateClassInput, type Class, type DeleteInput, type GetByIdInput } from '../schema';
import { sql } from 'drizzle-orm';

export async function createClass(input: CreateClassInput): Promise<Class> {
  try {
    // Create the classes table if it doesn't exist
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(255) NOT NULL,
        class_code VARCHAR(50) NOT NULL UNIQUE,
        course_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        academic_year VARCHAR(20) NOT NULL,
        semester VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Insert class record using raw SQL with proper parameter handling
    const result = await db.execute(sql`
      INSERT INTO classes (class_name, class_code, course_id, teacher_id, academic_year, semester)
      VALUES (${input.className}, ${input.classCode}, ${input.courseId}, ${input.teacherId}, ${input.academicYear}, ${input.semester})
      RETURNING id, class_name, class_code, course_id, teacher_id, academic_year, semester, created_at, updated_at
    `);

    const rows = result.rows as any[];
    const classRecord = rows[0];
    return {
      id: classRecord.id,
      className: classRecord.class_name,
      classCode: classRecord.class_code,
      courseId: classRecord.course_id,
      teacherId: classRecord.teacher_id,
      academicYear: classRecord.academic_year,
      semester: classRecord.semester,
      createdAt: new Date(classRecord.created_at),
      updatedAt: new Date(classRecord.updated_at)
    };
  } catch (error) {
    console.error('Class creation failed:', error);
    throw error;
  }
}

export async function getClasses(): Promise<Class[]> {
  try {
    // Ensure table exists
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(255) NOT NULL,
        class_code VARCHAR(50) NOT NULL UNIQUE,
        course_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        academic_year VARCHAR(20) NOT NULL,
        semester VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    const result = await db.execute(sql`
      SELECT id, class_name, class_code, course_id, teacher_id, academic_year, semester, created_at, updated_at
      FROM classes
      ORDER BY created_at DESC
    `);

    const rows = result.rows as any[];
    return rows.map((classRecord: any) => ({
      id: classRecord.id,
      className: classRecord.class_name,
      classCode: classRecord.class_code,
      courseId: classRecord.course_id,
      teacherId: classRecord.teacher_id,
      academicYear: classRecord.academic_year,
      semester: classRecord.semester,
      createdAt: new Date(classRecord.created_at),
      updatedAt: new Date(classRecord.updated_at)
    }));
  } catch (error) {
    console.error('Failed to fetch classes:', error);
    throw error;
  }
}

export async function getClassById(input: GetByIdInput): Promise<Class | null> {
  try {
    // Ensure table exists
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(255) NOT NULL,
        class_code VARCHAR(50) NOT NULL UNIQUE,
        course_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        academic_year VARCHAR(20) NOT NULL,
        semester VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    const result = await db.execute(sql`
      SELECT id, class_name, class_code, course_id, teacher_id, academic_year, semester, created_at, updated_at
      FROM classes
      WHERE id = ${input.id}
    `);

    const rows = result.rows as any[];
    if (rows.length === 0) {
      return null;
    }

    const classRecord = rows[0];
    return {
      id: classRecord.id,
      className: classRecord.class_name,
      classCode: classRecord.class_code,
      courseId: classRecord.course_id,
      teacherId: classRecord.teacher_id,
      academicYear: classRecord.academic_year,
      semester: classRecord.semester,
      createdAt: new Date(classRecord.created_at),
      updatedAt: new Date(classRecord.updated_at)
    };
  } catch (error) {
    console.error('Failed to fetch class by ID:', error);
    throw error;
  }
}

export async function updateClass(input: UpdateClassInput): Promise<Class> {
  try {
    // Ensure table exists
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(255) NOT NULL,
        class_code VARCHAR(50) NOT NULL UNIQUE,
        course_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        academic_year VARCHAR(20) NOT NULL,
        semester VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Build update clauses
    const updateClauses: string[] = [];
    if (input.className !== undefined) updateClauses.push(`class_name = '${input.className}'`);
    if (input.classCode !== undefined) updateClauses.push(`class_code = '${input.classCode}'`);
    if (input.courseId !== undefined) updateClauses.push(`course_id = ${input.courseId}`);
    if (input.teacherId !== undefined) updateClauses.push(`teacher_id = ${input.teacherId}`);
    if (input.academicYear !== undefined) updateClauses.push(`academic_year = '${input.academicYear}'`);
    if (input.semester !== undefined) updateClauses.push(`semester = '${input.semester}'`);
    
    // Always update the updatedAt timestamp
    updateClauses.push(`updated_at = NOW()`);

    const updateQuery = sql.raw(`
      UPDATE classes 
      SET ${updateClauses.join(', ')}
      WHERE id = ${input.id}
      RETURNING id, class_name, class_code, course_id, teacher_id, academic_year, semester, created_at, updated_at
    `);

    const result = await db.execute(updateQuery);
    const rows = result.rows as any[];

    if (rows.length === 0) {
      throw new Error(`Class with ID ${input.id} not found`);
    }

    const classRecord = rows[0];
    return {
      id: classRecord.id,
      className: classRecord.class_name,
      classCode: classRecord.class_code,
      courseId: classRecord.course_id,
      teacherId: classRecord.teacher_id,
      academicYear: classRecord.academic_year,
      semester: classRecord.semester,
      createdAt: new Date(classRecord.created_at),
      updatedAt: new Date(classRecord.updated_at)
    };
  } catch (error) {
    console.error('Class update failed:', error);
    throw error;
  }
}

export async function deleteClass(input: DeleteInput): Promise<boolean> {
  try {
    // Ensure table exists
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        class_name VARCHAR(255) NOT NULL,
        class_code VARCHAR(50) NOT NULL UNIQUE,
        course_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        academic_year VARCHAR(20) NOT NULL,
        semester VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    const result = await db.execute(sql`
      DELETE FROM classes 
      WHERE id = ${input.id}
      RETURNING id
    `);

    const rows = result.rows as any[];
    return rows.length > 0;
  } catch (error) {
    console.error('Class deletion failed:', error);
    throw error;
  }
}