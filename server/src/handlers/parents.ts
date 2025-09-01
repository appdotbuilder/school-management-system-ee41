import { db } from '../db';
import { sql } from 'drizzle-orm';
import { type CreateParentInput, type UpdateParentInput, type Parent, type DeleteInput, type GetByIdInput, type CreateParentStudentInput, type ParentStudent } from '../schema';

export async function createParent(input: CreateParentInput): Promise<Parent> {
  try {
    const result = await db.execute(sql`
      INSERT INTO parents (first_name, last_name, email, phone_number, address, created_at, updated_at)
      VALUES (${input.firstName}, ${input.lastName}, ${input.email}, ${input.phoneNumber}, ${input.address}, NOW(), NOW())
      RETURNING *
    `);

    const parent = result.rows[0] as any;
    return {
      id: parent.id,
      firstName: parent.first_name,
      lastName: parent.last_name,
      email: parent.email,
      phoneNumber: parent.phone_number,
      address: parent.address,
      createdAt: new Date(parent.created_at),
      updatedAt: new Date(parent.updated_at)
    };
  } catch (error) {
    console.error('Parent creation failed:', error);
    throw error;
  }
}

export async function getParents(): Promise<Parent[]> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM parents
      ORDER BY created_at DESC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  } catch (error) {
    console.error('Failed to fetch parents:', error);
    throw error;
  }
}

export async function getParentById(input: GetByIdInput): Promise<Parent | null> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM parents
      WHERE id = ${input.id}
    `);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Failed to fetch parent by ID:', error);
    throw error;
  }
}

export async function updateParent(input: UpdateParentInput): Promise<Parent> {
  try {
    // First get the current parent data
    const current = await getParentById({ id: input.id });
    if (!current) {
      throw new Error('Parent not found');
    }

    // Build the update values using current data as defaults
    const firstName = input.firstName !== undefined ? input.firstName : current.firstName;
    const lastName = input.lastName !== undefined ? input.lastName : current.lastName;
    const email = input.email !== undefined ? input.email : current.email;
    const phoneNumber = input.phoneNumber !== undefined ? input.phoneNumber : current.phoneNumber;
    const address = input.address !== undefined ? input.address : current.address;

    const result = await db.execute(sql`
      UPDATE parents 
      SET first_name = ${firstName}, 
          last_name = ${lastName}, 
          email = ${email}, 
          phone_number = ${phoneNumber}, 
          address = ${address}, 
          updated_at = NOW()
      WHERE id = ${input.id}
      RETURNING *
    `);

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phoneNumber: row.phone_number,
      address: row.address,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Parent update failed:', error);
    throw error;
  }
}

export async function deleteParent(input: DeleteInput): Promise<boolean> {
  try {
    // First delete any parent-student relationships
    await db.execute(sql`
      DELETE FROM parent_students
      WHERE parent_id = ${input.id}
    `);

    // Then delete the parent
    const result = await db.execute(sql`
      DELETE FROM parents
      WHERE id = ${input.id}
    `);

    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Parent deletion failed:', error);
    throw error;
  }
}

export async function linkParentToStudent(input: CreateParentStudentInput): Promise<ParentStudent> {
  try {
    // Check if relationship already exists
    const existing = await db.execute(sql`
      SELECT * FROM parent_students
      WHERE parent_id = ${input.parentId} AND student_id = ${input.studentId}
    `);

    if (existing.rows.length > 0) {
      const row = existing.rows[0] as any;
      return {
        id: row.id,
        parentId: row.parent_id,
        studentId: row.student_id,
        createdAt: new Date(row.created_at)
      };
    }

    const result = await db.execute(sql`
      INSERT INTO parent_students (parent_id, student_id, created_at)
      VALUES (${input.parentId}, ${input.studentId}, NOW())
      RETURNING *
    `);

    const row = result.rows[0] as any;
    return {
      id: row.id,
      parentId: row.parent_id,
      studentId: row.student_id,
      createdAt: new Date(row.created_at)
    };
  } catch (error) {
    console.error('Parent-student linking failed:', error);
    throw error;
  }
}

export async function unlinkParentFromStudent(input: CreateParentStudentInput): Promise<boolean> {
  try {
    const result = await db.execute(sql`
      DELETE FROM parent_students
      WHERE parent_id = ${input.parentId} AND student_id = ${input.studentId}
    `);

    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Parent-student unlinking failed:', error);
    throw error;
  }
}

export async function getStudentsByParentId(input: GetByIdInput): Promise<ParentStudent[]> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM parent_students
      WHERE parent_id = ${input.id}
      ORDER BY created_at DESC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      parentId: row.parent_id,
      studentId: row.student_id,
      createdAt: new Date(row.created_at)
    }));
  } catch (error) {
    console.error('Failed to fetch students by parent ID:', error);
    throw error;
  }
}

export async function getParentsByStudentId(input: GetByIdInput): Promise<ParentStudent[]> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM parent_students
      WHERE student_id = ${input.id}
      ORDER BY created_at DESC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      parentId: row.parent_id,
      studentId: row.student_id,
      createdAt: new Date(row.created_at)
    }));
  } catch (error) {
    console.error('Failed to fetch parents by student ID:', error);
    throw error;
  }
}