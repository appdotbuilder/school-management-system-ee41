import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Trophy, User, Calendar, FileText, Filter } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { Grade, CreateGradeInput, UpdateGradeInput, Student, Class } from '../../../server/src/schema';

export function GradesManagement() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [filter, setFilter] = useState<'all' | 'student' | 'class'>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);

  const [formData, setFormData] = useState<CreateGradeInput>({
    studentId: 0,
    classId: 0,
    gradeValue: 'A',
    assignedDate: '',
    notes: null
  });

  const gradeValues = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'] as const;

  // Note: Removed unused loadData function as we use loadFilteredData instead

  const loadFilteredData = useCallback(async () => {
    try {
      let gradesResult;
      if (filter === 'student' && selectedStudentId) {
        gradesResult = await trpc.getGradesByStudentId.query({ id: selectedStudentId });
      } else if (filter === 'class' && selectedClassId) {
        gradesResult = await trpc.getGradesByClassId.query({ id: selectedClassId });
      } else {
        gradesResult = await trpc.getGrades.query();
      }
      setGrades(gradesResult);
    } catch (error) {
      console.error('Failed to load filtered grades:', error);
    }
  }, [filter, selectedStudentId, selectedClassId]);

  useEffect(() => {
    const loadInitialData = async () => {
      const [studentsResult, classesResult] = await Promise.all([
        trpc.getStudents.query(),
        trpc.getClasses.query()
      ]);
      setStudents(studentsResult);
      setClasses(classesResult);
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    loadFilteredData();
  }, [loadFilteredData]);

  const resetForm = () => {
    setFormData({
      studentId: 0,
      classId: 0,
      gradeValue: 'A',
      assignedDate: '',
      notes: null
    });
    setEditingGrade(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (grade: Grade) => {
    setFormData({
      studentId: grade.studentId,
      classId: grade.classId,
      gradeValue: grade.gradeValue as typeof gradeValues[number],
      assignedDate: grade.assignedDate.toISOString().split('T')[0],
      notes: grade.notes
    });
    setEditingGrade(grade);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (editingGrade) {
        const updateData: UpdateGradeInput = {
          id: editingGrade.id,
          ...formData
        };
        const response = await trpc.updateGrade.mutate(updateData);
        setGrades((prev: Grade[]) => prev.map((g: Grade) => g.id === editingGrade.id ? response : g));
      } else {
        const response = await trpc.createGrade.mutate(formData);
        if (filter === 'all' || 
           (filter === 'student' && response.studentId === selectedStudentId) ||
           (filter === 'class' && response.classId === selectedClassId)) {
          setGrades((prev: Grade[]) => [...prev, response]);
        }
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save grade:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await trpc.deleteGrade.mutate({ id });
      setGrades((prev: Grade[]) => prev.filter((g: Grade) => g.id !== id));
    } catch (error) {
      console.error('Failed to delete grade:', error);
    }
  };

  const getStudentInfo = (studentId: number) => {
    return students.find((s: Student) => s.id === studentId);
  };

  const getClassInfo = (classId: number) => {
    return classes.find((c: Class) => c.id === classId);
  };

  const getGradeColor = (gradeValue: string) => {
    if (['A+', 'A', 'A-'].includes(gradeValue)) return 'bg-green-100 text-green-800';
    if (['B+', 'B', 'B-'].includes(gradeValue)) return 'bg-blue-100 text-blue-800';
    if (['C+', 'C', 'C-'].includes(gradeValue)) return 'bg-yellow-100 text-yellow-800';
    if (['D+', 'D', 'D-'].includes(gradeValue)) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Grades</h2>
          <p className="text-gray-600">Manage student grades and assessments</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} className="bg-yellow-600 hover:bg-yellow-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Grade
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingGrade ? 'Edit Grade' : 'Add New Grade'}
              </DialogTitle>
              <DialogDescription>
                {editingGrade 
                  ? 'Update the grade information below.'
                  : 'Fill in the details to add a new grade record.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student</Label>
                  <Select
                    value={formData.studentId > 0 ? formData.studentId.toString() : ''}
                    onValueChange={(value: string) =>
                      setFormData((prev: CreateGradeInput) => ({ ...prev, studentId: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student: Student) => (
                        <SelectItem key={student.id} value={student.id.toString()}>
                          {student.firstName} {student.lastName} ({student.studentId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="classId">Class</Label>
                  <Select
                    value={formData.classId.toString()}
                    onValueChange={(value: string) =>
                      setFormData((prev: CreateGradeInput) => ({ ...prev, classId: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((classItem: Class) => (
                        <SelectItem key={classItem.id} value={classItem.id.toString()}>
                          {classItem.className}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gradeValue">Grade</Label>
                  <Select
                    value={formData.gradeValue}
                    onValueChange={(value: typeof gradeValues[number]) =>
                      setFormData((prev: CreateGradeInput) => ({ ...prev, gradeValue: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {gradeValues.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assignedDate">Assigned Date</Label>
                  <Input
                    id="assignedDate"
                    type="date"
                    value={typeof formData.assignedDate === 'string' ? formData.assignedDate : ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData((prev: CreateGradeInput) => ({ ...prev, assignedDate: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes || ''}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setFormData((prev: CreateGradeInput) => ({ 
                      ...prev, 
                      notes: e.target.value || null 
                    }))
                  }
                  placeholder="Additional notes about this grade..."
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : editingGrade ? 'Update Grade' : 'Add Grade'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Filter className="h-5 w-5 mr-2" />
            Filter Grades
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                All Grades
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={filter === 'student' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('student')}
              >
                By Student
              </Button>
              {filter === 'student' && (
                <Select
                  value={selectedStudentId?.toString() || ''}
                  onValueChange={(value: string) => setSelectedStudentId(parseInt(value))}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student: Student) => (
                      <SelectItem key={student.id} value={student.id.toString()}>
                        {student.firstName} {student.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant={filter === 'class' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('class')}
              >
                By Class
              </Button>
              {filter === 'class' && (
                <Select
                  value={selectedClassId?.toString() || ''}
                  onValueChange={(value: string) => setSelectedClassId(parseInt(value))}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classItem: Class) => (
                      <SelectItem key={classItem.id} value={classItem.id.toString()}>
                        {classItem.className}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grades List */}
      {grades.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No grades found</p>
              <p className="text-gray-400">Add your first grade to get started!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {grades.map((grade: Grade) => {
            const student = getStudentInfo(grade.studentId);
            const classInfo = getClassInfo(grade.classId);
            
            return (
              <Card key={grade.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className={getGradeColor(grade.gradeValue)}>
                      {grade.gradeValue}
                    </Badge>
                    <div className="text-sm text-gray-500">
                      {grade.assignedDate.toLocaleDateString()}
                    </div>
                  </div>
                  <CardTitle className="text-lg">
                    {classInfo?.className || 'Unknown Class'}
                  </CardTitle>
                  <CardDescription className="flex items-center text-sm">
                    <User className="h-4 w-4 mr-1" />
                    {student ? `${student.firstName} ${student.lastName}` : 'Unknown Student'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    Assigned: {grade.assignedDate.toLocaleDateString()}
                  </div>
                  
                  {grade.notes && (
                    <div className="flex items-start text-sm text-gray-600">
                      <FileText className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                      <p className="line-clamp-2">{grade.notes}</p>
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(grade)}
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
                          <AlertDialogTitle>Delete Grade</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this {grade.gradeValue} grade? 
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(grade.id)}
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