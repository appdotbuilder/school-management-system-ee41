import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Calendar, User, BookOpen, Clock } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { Class, CreateClassInput, UpdateClassInput, Course, Teacher } from '../../../server/src/schema';

export function ClassesManagement() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  const [formData, setFormData] = useState<CreateClassInput>({
    className: '',
    classCode: '',
    courseId: 0,
    teacherId: 0,
    academicYear: '',
    semester: 'Fall'
  });

  const loadData = useCallback(async () => {
    try {
      const [classesResult, coursesResult, teachersResult] = await Promise.all([
        trpc.getClasses.query(),
        trpc.getCourses.query(),
        trpc.getTeachers.query()
      ]);
      setClasses(classesResult);
      setCourses(coursesResult);
      setTeachers(teachersResult);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setFormData({
      className: '',
      classCode: '',
      courseId: 0,
      teacherId: 0,
      academicYear: '',
      semester: 'Fall'
    });
    setEditingClass(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (classItem: Class) => {
    setFormData({
      className: classItem.className,
      classCode: classItem.classCode,
      courseId: classItem.courseId,
      teacherId: classItem.teacherId,
      academicYear: classItem.academicYear,
      semester: classItem.semester as 'Fall' | 'Spring' | 'Summer'
    });
    setEditingClass(classItem);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (editingClass) {
        const updateData: UpdateClassInput = {
          id: editingClass.id,
          ...formData
        };
        const response = await trpc.updateClass.mutate(updateData);
        setClasses((prev: Class[]) => prev.map((c: Class) => c.id === editingClass.id ? response : c));
      } else {
        const response = await trpc.createClass.mutate(formData);
        setClasses((prev: Class[]) => [...prev, response]);
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save class:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await trpc.deleteClass.mutate({ id });
      setClasses((prev: Class[]) => prev.filter((c: Class) => c.id !== id));
    } catch (error) {
      console.error('Failed to delete class:', error);
    }
  };

  const getCourseInfo = (courseId: number) => {
    return courses.find((c: Course) => c.id === courseId);
  };

  const getTeacherInfo = (teacherId: number) => {
    return teachers.find((t: Teacher) => t.id === teacherId);
  };

  const getSemesterColor = (semester: string) => {
    switch (semester) {
      case 'Fall': return 'bg-orange-100 text-orange-800';
      case 'Spring': return 'bg-green-100 text-green-800';
      case 'Summer': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Classes</h2>
          <p className="text-gray-600">Manage class schedules and assignments</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} className="bg-orange-600 hover:bg-orange-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingClass ? 'Edit Class' : 'Add New Class'}
              </DialogTitle>
              <DialogDescription>
                {editingClass 
                  ? 'Update the class information below.'
                  : 'Fill in the details to add a new class to the schedule.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="className">Class Name</Label>
                <Input
                  id="className"
                  value={formData.className}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateClassInput) => ({ ...prev, className: e.target.value }))
                  }
                  placeholder="e.g., Math 101 - Section A"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="classCode">Class Code</Label>
                <Input
                  id="classCode"
                  value={formData.classCode}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateClassInput) => ({ ...prev, classCode: e.target.value }))
                  }
                  placeholder="e.g., MATH101-A"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="courseId">Course</Label>
                  <Select
                    value={formData.courseId > 0 ? formData.courseId.toString() : ''}
                    onValueChange={(value: string) =>
                      setFormData((prev: CreateClassInput) => ({ ...prev, courseId: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((course: Course) => (
                        <SelectItem key={course.id} value={course.id.toString()}>
                          {course.courseCode} - {course.courseName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacherId">Teacher</Label>
                  <Select
                    value={formData.teacherId.toString()}
                    onValueChange={(value: string) =>
                      setFormData((prev: CreateClassInput) => ({ ...prev, teacherId: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map((teacher: Teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id.toString()}>
                          {teacher.firstName} {teacher.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="academicYear">Academic Year</Label>
                  <Input
                    id="academicYear"
                    value={formData.academicYear}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData((prev: CreateClassInput) => ({ ...prev, academicYear: e.target.value }))
                    }
                    placeholder="e.g., 2024-2025"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="semester">Semester</Label>
                  <Select
                    value={formData.semester}
                    onValueChange={(value: 'Fall' | 'Spring' | 'Summer') =>
                      setFormData((prev: CreateClassInput) => ({ ...prev, semester: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fall">Fall</SelectItem>
                      <SelectItem value="Spring">Spring</SelectItem>
                      <SelectItem value="Summer">Summer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : editingClass ? 'Update Class' : 'Add Class'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Classes List */}
      {classes.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No classes found</p>
              <p className="text-gray-400">Add your first class to get started!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((classItem: Class) => {
            const course = getCourseInfo(classItem.courseId);
            const teacher = getTeacherInfo(classItem.teacherId);
            
            return (
              <Card key={classItem.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {classItem.className}
                    </CardTitle>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      {classItem.classCode}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {classItem.academicYear}
                    </div>
                    <Badge variant="secondary" className={getSemesterColor(classItem.semester)}>
                      {classItem.semester}
                    </Badge>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {course && (
                    <div className="flex items-center text-sm text-gray-600">
                      <BookOpen className="h-4 w-4 mr-2" />
                      {course.courseCode} - {course.courseName}
                    </div>
                  )}
                  {teacher && (
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="h-4 w-4 mr-2" />
                      {teacher.firstName} {teacher.lastName}
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(classItem)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Class</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{classItem.className}"? 
                            This action cannot be undone and may affect related grades.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(classItem.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}