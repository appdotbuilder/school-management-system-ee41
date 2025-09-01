import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import { 
  createStudentInputSchema, 
  updateStudentInputSchema, 
  createTeacherInputSchema, 
  updateTeacherInputSchema,
  createCourseInputSchema,
  updateCourseInputSchema,
  createClassInputSchema,
  updateClassInputSchema,
  createGradeInputSchema,
  updateGradeInputSchema,
  createParentInputSchema,
  updateParentInputSchema,
  createParentStudentInputSchema,
  deleteInputSchema,
  getByIdInputSchema
} from './schema';

// Import handlers
import { createStudent, getStudents, getStudentById, updateStudent, deleteStudent } from './handlers/students';
import { createTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher } from './handlers/teachers';
import { createCourse, getCourses, getCourseById, updateCourse, deleteCourse } from './handlers/courses';
import { createClass, getClasses, getClassById, updateClass, deleteClass } from './handlers/classes';
import { createGrade, getGrades, getGradeById, getGradesByStudentId, getGradesByClassId, updateGrade, deleteGrade } from './handlers/grades';
import { 
  createParent, 
  getParents, 
  getParentById, 
  updateParent, 
  deleteParent, 
  linkParentToStudent, 
  unlinkParentFromStudent, 
  getStudentsByParentId, 
  getParentsByStudentId 
} from './handlers/parents';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Student routes
  createStudent: publicProcedure
    .input(createStudentInputSchema)
    .mutation(({ input }) => createStudent(input)),
  getStudents: publicProcedure
    .query(() => getStudents()),
  getStudentById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getStudentById(input)),
  updateStudent: publicProcedure
    .input(updateStudentInputSchema)
    .mutation(({ input }) => updateStudent(input)),
  deleteStudent: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteStudent(input)),

  // Teacher routes
  createTeacher: publicProcedure
    .input(createTeacherInputSchema)
    .mutation(({ input }) => createTeacher(input)),
  getTeachers: publicProcedure
    .query(() => getTeachers()),
  getTeacherById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getTeacherById(input)),
  updateTeacher: publicProcedure
    .input(updateTeacherInputSchema)
    .mutation(({ input }) => updateTeacher(input)),
  deleteTeacher: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteTeacher(input)),

  // Course routes
  createCourse: publicProcedure
    .input(createCourseInputSchema)
    .mutation(({ input }) => createCourse(input)),
  getCourses: publicProcedure
    .query(() => getCourses()),
  getCourseById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getCourseById(input)),
  updateCourse: publicProcedure
    .input(updateCourseInputSchema)
    .mutation(({ input }) => updateCourse(input)),
  deleteCourse: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteCourse(input)),

  // Class routes
  createClass: publicProcedure
    .input(createClassInputSchema)
    .mutation(({ input }) => createClass(input)),
  getClasses: publicProcedure
    .query(() => getClasses()),
  getClassById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getClassById(input)),
  updateClass: publicProcedure
    .input(updateClassInputSchema)
    .mutation(({ input }) => updateClass(input)),
  deleteClass: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteClass(input)),

  // Grade routes
  createGrade: publicProcedure
    .input(createGradeInputSchema)
    .mutation(({ input }) => createGrade(input)),
  getGrades: publicProcedure
    .query(() => getGrades()),
  getGradeById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getGradeById(input)),
  getGradesByStudentId: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getGradesByStudentId(input)),
  getGradesByClassId: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getGradesByClassId(input)),
  updateGrade: publicProcedure
    .input(updateGradeInputSchema)
    .mutation(({ input }) => updateGrade(input)),
  deleteGrade: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteGrade(input)),

  // Parent routes
  createParent: publicProcedure
    .input(createParentInputSchema)
    .mutation(({ input }) => createParent(input)),
  getParents: publicProcedure
    .query(() => getParents()),
  getParentById: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getParentById(input)),
  updateParent: publicProcedure
    .input(updateParentInputSchema)
    .mutation(({ input }) => updateParent(input)),
  deleteParent: publicProcedure
    .input(deleteInputSchema)
    .mutation(({ input }) => deleteParent(input)),

  // Parent-Student relationship routes
  linkParentToStudent: publicProcedure
    .input(createParentStudentInputSchema)
    .mutation(({ input }) => linkParentToStudent(input)),
  unlinkParentFromStudent: publicProcedure
    .input(createParentStudentInputSchema)
    .mutation(({ input }) => unlinkParentFromStudent(input)),
  getStudentsByParentId: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getStudentsByParentId(input)),
  getParentsByStudentId: publicProcedure
    .input(getByIdInputSchema)
    .query(({ input }) => getParentsByStudentId(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();