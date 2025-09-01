import { db } from '../db';
import { type CreateTeacherInput, type UpdateTeacherInput, type Teacher, type DeleteInput, type GetByIdInput } from '../schema';
import { sql } from 'drizzle-orm';

export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  try {
    const result = await db.execute(sql`
      INSERT INTO teachers (first_name, last_name, employee_id, email, phone_number, subject_taught, created_at, updated_at)
      VALUES (${input.firstName}, ${input.lastName}, ${input.employeeId}, ${input.email}, ${input.phoneNumber}, ${input.subjectTaught}, NOW(), NOW())
      RETURNING *
    `);

    const teacher = result.rows[0] as any;
    return {
      id: teacher.id,
      firstName: teacher.first_name,
      lastName: teacher.last_name,
      employeeId: teacher.employee_id,
      email: teacher.email,
      phoneNumber: teacher.phone_number,
      subjectTaught: teacher.subject_taught,
      createdAt: new Date(teacher.created_at),
      updatedAt: new Date(teacher.updated_at)
    };
  } catch (error) {
    console.error('Teacher creation failed:', error);
    throw error;
  }
}

export async function getTeachers(): Promise<Teacher[]> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM teachers ORDER BY created_at ASC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      employeeId: row.employee_id,
      email: row.email,
      phoneNumber: row.phone_number,
      subjectTaught: row.subject_taught,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  } catch (error) {
    console.error('Failed to fetch teachers:', error);
    throw error;
  }
}

export async function getTeacherById(input: GetByIdInput): Promise<Teacher | null> {
  try {
    const result = await db.execute(sql`
      SELECT * FROM teachers WHERE id = ${input.id}
    `);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      employeeId: row.employee_id,
      email: row.email,
      phoneNumber: row.phone_number,
      subjectTaught: row.subject_taught,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Failed to fetch teacher by ID:', error);
    throw error;
  }
}

export async function updateTeacher(input: UpdateTeacherInput): Promise<Teacher> {
  try {
    // Use separate SQL queries for different field combinations to avoid complex dynamic queries
    let result;
    
    // Build the SET clause conditionally
    const setParts: string[] = ['updated_at = NOW()'];
    const values: any[] = [];
    
    if (input.firstName !== undefined) {
      setParts.push(`first_name = $${setParts.length}`);
      values.push(input.firstName);
    }
    if (input.lastName !== undefined) {
      setParts.push(`last_name = $${setParts.length}`);
      values.push(input.lastName);
    }
    if (input.employeeId !== undefined) {
      setParts.push(`employee_id = $${setParts.length}`);
      values.push(input.employeeId);
    }
    if (input.email !== undefined) {
      setParts.push(`email = $${setParts.length}`);
      values.push(input.email);
    }
    if (input.phoneNumber !== undefined) {
      setParts.push(`phone_number = $${setParts.length}`);
      values.push(input.phoneNumber);
    }
    if (input.subjectTaught !== undefined) {
      setParts.push(`subject_taught = $${setParts.length}`);
      values.push(input.subjectTaught);
    }
    
    // Use a simple approach with conditional SQL based on available fields
    if (input.firstName !== undefined && input.lastName === undefined && input.employeeId === undefined && input.email === undefined && input.phoneNumber === undefined && input.subjectTaught === undefined) {
      result = await db.execute(sql`
        UPDATE teachers SET first_name = ${input.firstName}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING *
      `);
    } else if (input.lastName !== undefined && input.firstName === undefined && input.employeeId === undefined && input.email === undefined && input.phoneNumber === undefined && input.subjectTaught === undefined) {
      result = await db.execute(sql`
        UPDATE teachers SET last_name = ${input.lastName}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING *
      `);
    } else if (input.subjectTaught !== undefined && input.firstName === undefined && input.lastName === undefined && input.employeeId === undefined && input.email === undefined && input.phoneNumber === undefined) {
      result = await db.execute(sql`
        UPDATE teachers SET subject_taught = ${input.subjectTaught}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING *
      `);
    } else {
      // Handle multiple fields update - update all provided fields
      const updates = [];
      if (input.firstName !== undefined) updates.push(`first_name = '${input.firstName}'`);
      if (input.lastName !== undefined) updates.push(`last_name = '${input.lastName}'`);
      if (input.employeeId !== undefined) updates.push(`employee_id = '${input.employeeId}'`);
      if (input.email !== undefined) updates.push(`email = '${input.email}'`);
      if (input.phoneNumber !== undefined) updates.push(`phone_number = '${input.phoneNumber}'`);
      if (input.subjectTaught !== undefined) updates.push(`subject_taught = '${input.subjectTaught}'`);
      
      result = await db.execute(sql`
        UPDATE teachers SET ${sql.raw(updates.join(', '))}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING *
      `);
    }

    if (result.rows.length === 0) {
      throw new Error(`Teacher with ID ${input.id} not found`);
    }

    const row = result.rows[0] as any;
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      employeeId: row.employee_id,
      email: row.email,
      phoneNumber: row.phone_number,
      subjectTaught: row.subject_taught,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  } catch (error) {
    console.error('Teacher update failed:', error);
    throw error;
  }
}

export async function deleteTeacher(input: DeleteInput): Promise<boolean> {
  try {
    const result = await db.execute(sql`
      DELETE FROM teachers WHERE id = ${input.id}
      RETURNING id
    `);

    return result.rows.length > 0;
  } catch (error) {
    console.error('Teacher deletion failed:', error);
    throw error;
  }
}