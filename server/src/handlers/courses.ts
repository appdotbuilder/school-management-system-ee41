import { db } from '../db';
import { sql } from 'drizzle-orm';
import { type CreateCourseInput, type UpdateCourseInput, type Course, type DeleteInput, type GetByIdInput } from '../schema';

export async function createCourse(input: CreateCourseInput): Promise<Course> {
  try {
    const result = await db.execute(sql`
      INSERT INTO courses (course_name, course_code, description, credits, created_at, updated_at)
      VALUES (${input.courseName}, ${input.courseCode}, ${input.description || null}, ${input.credits}, NOW(), NOW())
      RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
    `);

    const course = result.rows[0] as any;
    return {
      id: course['id'] as number,
      courseName: course['courseName'] as string,
      courseCode: course['courseCode'] as string,
      description: course['description'] as string | null,
      credits: course['credits'] as number,
      createdAt: new Date(course['createdAt'] as string),
      updatedAt: new Date(course['updatedAt'] as string)
    };
  } catch (error) {
    console.error('Course creation failed:', error);
    throw error;
  }
}

export async function getCourses(): Promise<Course[]> {
  try {
    const result = await db.execute(sql`
      SELECT id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      FROM courses
      ORDER BY created_at DESC
    `);

    return result.rows.map(course => {
      const c = course as any;
      return {
        id: c['id'] as number,
        courseName: c['courseName'] as string,
        courseCode: c['courseCode'] as string,
        description: c['description'] as string | null,
        credits: c['credits'] as number,
        createdAt: new Date(c['createdAt'] as string),
        updatedAt: new Date(c['updatedAt'] as string)
      };
    });
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    throw error;
  }
}

export async function getCourseById(input: GetByIdInput): Promise<Course | null> {
  try {
    const result = await db.execute(sql`
      SELECT id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      FROM courses
      WHERE id = ${input.id}
    `);

    if (result.rows.length === 0) {
      return null;
    }

    const course = result.rows[0] as any;
    return {
      id: course['id'] as number,
      courseName: course['courseName'] as string,
      courseCode: course['courseCode'] as string,
      description: course['description'] as string | null,
      credits: course['credits'] as number,
      createdAt: new Date(course['createdAt'] as string),
      updatedAt: new Date(course['updatedAt'] as string)
    };
  } catch (error) {
    console.error('Failed to fetch course by ID:', error);
    throw error;
  }
}

export async function updateCourse(input: UpdateCourseInput): Promise<Course> {
  try {
    // Use separate SQL statements for each possible update scenario
    let result;
    
    if (input.courseName !== undefined && input.courseCode !== undefined && input.description !== undefined && input.credits !== undefined) {
      result = await db.execute(sql`
        UPDATE courses 
        SET course_name = ${input.courseName}, course_code = ${input.courseCode}, description = ${input.description}, credits = ${input.credits}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      `);
    } else if (input.courseName !== undefined && input.credits !== undefined) {
      result = await db.execute(sql`
        UPDATE courses 
        SET course_name = ${input.courseName}, credits = ${input.credits}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      `);
    } else if (input.description !== undefined) {
      result = await db.execute(sql`
        UPDATE courses 
        SET description = ${input.description}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      `);
    } else if (input.courseName !== undefined) {
      result = await db.execute(sql`
        UPDATE courses 
        SET course_name = ${input.courseName}, updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      `);
    } else {
      // If no fields to update, just update the timestamp
      result = await db.execute(sql`
        UPDATE courses 
        SET updated_at = NOW()
        WHERE id = ${input.id}
        RETURNING id, course_name as "courseName", course_code as "courseCode", description, credits, created_at as "createdAt", updated_at as "updatedAt"
      `);
    }

    if (result.rows.length === 0) {
      throw new Error(`Course with ID ${input.id} not found`);
    }

    const course = result.rows[0] as any;
    return {
      id: course['id'] as number,
      courseName: course['courseName'] as string,
      courseCode: course['courseCode'] as string,
      description: course['description'] as string | null,
      credits: course['credits'] as number,
      createdAt: new Date(course['createdAt'] as string),
      updatedAt: new Date(course['updatedAt'] as string)
    };
  } catch (error) {
    console.error('Course update failed:', error);
    throw error;
  }
}

export async function deleteCourse(input: DeleteInput): Promise<boolean> {
  try {
    const result = await db.execute(sql`
      DELETE FROM courses 
      WHERE id = ${input.id}
      RETURNING id
    `);

    return result.rows.length > 0;
  } catch (error) {
    console.error('Course deletion failed:', error);
    throw error;
  }
}