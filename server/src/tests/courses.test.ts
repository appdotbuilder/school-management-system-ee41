import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { sql } from 'drizzle-orm';
import { type CreateCourseInput, type UpdateCourseInput } from '../schema';
import { createCourse, getCourses, getCourseById, updateCourse, deleteCourse } from '../handlers/courses';

// Test input data
const testCourseInput: CreateCourseInput = {
  courseName: 'Introduction to Computer Science',
  courseCode: 'CS101',
  description: 'An introductory course covering fundamental concepts of computer science',
  credits: 3
};

const testCourseInputWithoutDescription: CreateCourseInput = {
  courseName: 'Advanced Mathematics',
  courseCode: 'MATH201',
  credits: 4
};

describe('courses handlers', () => {
  beforeEach(async () => {
    await createDB();
    // Create courses table since schema is empty
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        course_name VARCHAR(255) NOT NULL,
        course_code VARCHAR(50) NOT NULL,
        description TEXT,
        credits INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
  });
  
  afterEach(resetDB);

  describe('createCourse', () => {
    it('should create a course with all fields', async () => {
      const result = await createCourse(testCourseInput);

      expect(result.courseName).toEqual('Introduction to Computer Science');
      expect(result.courseCode).toEqual('CS101');
      expect(result.description).toEqual('An introductory course covering fundamental concepts of computer science');
      expect(result.credits).toEqual(3);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a course without description', async () => {
      const result = await createCourse(testCourseInputWithoutDescription);

      expect(result.courseName).toEqual('Advanced Mathematics');
      expect(result.courseCode).toEqual('MATH201');
      expect(result.description).toBeNull();
      expect(result.credits).toEqual(4);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should save course to database', async () => {
      const result = await createCourse(testCourseInput);

      const dbResult = await db.execute(sql`
        SELECT * FROM courses WHERE id = ${result.id}
      `);

      expect(dbResult.rows).toHaveLength(1);
      const course = dbResult.rows[0];
      expect(course['course_name']).toEqual('Introduction to Computer Science');
      expect(course['course_code']).toEqual('CS101');
      expect(course['description']).toEqual('An introductory course covering fundamental concepts of computer science');
      expect(course['credits']).toEqual(3);
      expect(course['created_at']).toBeDefined();
      expect(course['updated_at']).toBeDefined();
    });
  });

  describe('getCourses', () => {
    it('should return empty array when no courses exist', async () => {
      const result = await getCourses();
      expect(result).toEqual([]);
    });

    it('should return all courses', async () => {
      // Create multiple test courses
      const course1 = await createCourse(testCourseInput);
      const course2 = await createCourse(testCourseInputWithoutDescription);

      const result = await getCourses();

      expect(result).toHaveLength(2);
      expect(result.find(c => c.id === course1.id)).toBeDefined();
      expect(result.find(c => c.id === course2.id)).toBeDefined();
    });

    it('should return courses with proper field types', async () => {
      await createCourse(testCourseInput);

      const result = await getCourses();

      expect(result).toHaveLength(1);
      const course = result[0];
      expect(typeof course.id).toEqual('number');
      expect(typeof course.courseName).toEqual('string');
      expect(typeof course.courseCode).toEqual('string');
      expect(typeof course.credits).toEqual('number');
      expect(course.createdAt).toBeInstanceOf(Date);
      expect(course.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getCourseById', () => {
    it('should return null when course does not exist', async () => {
      const result = await getCourseById({ id: 999 });
      expect(result).toBeNull();
    });

    it('should return course when it exists', async () => {
      const created = await createCourse(testCourseInput);

      const result = await getCourseById({ id: created.id });

      expect(result).not.toBeNull();
      expect(result!.id).toEqual(created.id);
      expect(result!.courseName).toEqual('Introduction to Computer Science');
      expect(result!.courseCode).toEqual('CS101');
      expect(result!.description).toEqual('An introductory course covering fundamental concepts of computer science');
      expect(result!.credits).toEqual(3);
    });
  });

  describe('updateCourse', () => {
    it('should update all course fields', async () => {
      const created = await createCourse(testCourseInput);

      const updateInput: UpdateCourseInput = {
        id: created.id,
        courseName: 'Updated Course Name',
        courseCode: 'UPDATED101',
        description: 'Updated description',
        credits: 5
      };

      const result = await updateCourse(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.courseName).toEqual('Updated Course Name');
      expect(result.courseCode).toEqual('UPDATED101');
      expect(result.description).toEqual('Updated description');
      expect(result.credits).toEqual(5);
      expect(result.updatedAt.getTime()).toBeGreaterThan(created.updatedAt.getTime());
    });

    it('should update partial course fields', async () => {
      const created = await createCourse(testCourseInput);

      const updateInput: UpdateCourseInput = {
        id: created.id,
        courseName: 'Partially Updated Course',
        credits: 2
      };

      const result = await updateCourse(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.courseName).toEqual('Partially Updated Course');
      expect(result.courseCode).toEqual('CS101'); // Should remain unchanged
      expect(result.description).toEqual('An introductory course covering fundamental concepts of computer science'); // Should remain unchanged
      expect(result.credits).toEqual(2);
    });

    it('should update description to null', async () => {
      const created = await createCourse(testCourseInput);

      const updateInput: UpdateCourseInput = {
        id: created.id,
        description: null
      };

      const result = await updateCourse(updateInput);

      expect(result.id).toEqual(created.id);
      expect(result.description).toBeNull();
      expect(result.courseName).toEqual('Introduction to Computer Science'); // Should remain unchanged
    });

    it('should save updated course to database', async () => {
      const created = await createCourse(testCourseInput);

      const updateInput: UpdateCourseInput = {
        id: created.id,
        courseName: 'Database Updated Course'
      };

      await updateCourse(updateInput);

      const dbResult = await db.execute(sql`
        SELECT * FROM courses WHERE id = ${created.id}
      `);

      expect(dbResult.rows).toHaveLength(1);
      const course = dbResult.rows[0];
      expect(course['course_name']).toEqual('Database Updated Course');
      expect(course['course_code']).toEqual('CS101'); // Should remain unchanged
    });

    it('should throw error when course does not exist', async () => {
      const updateInput: UpdateCourseInput = {
        id: 999,
        courseName: 'Non-existent Course'
      };

      await expect(updateCourse(updateInput)).rejects.toThrow(/Course with ID 999 not found/i);
    });
  });

  describe('deleteCourse', () => {
    it('should return false when course does not exist', async () => {
      const result = await deleteCourse({ id: 999 });
      expect(result).toBe(false);
    });

    it('should delete course and return true', async () => {
      const created = await createCourse(testCourseInput);

      const result = await deleteCourse({ id: created.id });

      expect(result).toBe(true);

      // Verify course is deleted from database
      const dbResult = await db.execute(sql`
        SELECT * FROM courses WHERE id = ${created.id}
      `);

      expect(dbResult.rows).toHaveLength(0);
    });

    it('should remove course from database', async () => {
      const created1 = await createCourse(testCourseInput);
      const created2 = await createCourse(testCourseInputWithoutDescription);

      await deleteCourse({ id: created1.id });

      // Verify only one course remains
      const dbResult = await db.execute(sql`
        SELECT * FROM courses
      `);

      expect(dbResult.rows).toHaveLength(1);
      expect(dbResult.rows[0]['id']).toEqual(created2.id);
    });
  });
});