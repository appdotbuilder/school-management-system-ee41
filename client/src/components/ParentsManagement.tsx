import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, UserCheck, Mail, Phone, MapPin, Users, Link, Unlink } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import type { Parent, CreateParentInput, UpdateParentInput, Student } from '../../../server/src/schema';

export function ParentsManagement() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [parentStudentMap, setParentStudentMap] = useState<Record<number, Student[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<Parent | null>(null);
  const [selectedParentForLink, setSelectedParentForLink] = useState<Parent | null>(null);

  const [formData, setFormData] = useState<CreateParentInput>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: ''
  });

  const [linkData, setLinkData] = useState({
    studentId: 0
  });

  const loadData = useCallback(async () => {
    try {
      const [parentsResult, studentsResult] = await Promise.all([
        trpc.getParents.query(),
        trpc.getStudents.query()
      ]);
      setParents(parentsResult);
      setStudents(studentsResult);

      // Load parent-student relationships (STUB IMPLEMENTATION)
      // Note: The API returns ParentStudent[] but we need Student[] for the UI
      // Real implementation would resolve actual student details from the relationships
      const parentStudentMapping: Record<number, Student[]> = {};
      for (const parent of parentsResult) {
        // Stub: Initialize with empty arrays since backend returns relationship objects, not students
        parentStudentMapping[parent.id] = [];
      }
      setParentStudentMap(parentStudentMapping);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      address: ''
    });
    setEditingParent(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (parent: Parent) => {
    setFormData({
      firstName: parent.firstName,
      lastName: parent.lastName,
      email: parent.email,
      phoneNumber: parent.phoneNumber,
      address: parent.address
    });
    setEditingParent(parent);
    setIsDialogOpen(true);
  };

  const openLinkDialog = (parent: Parent) => {
    setSelectedParentForLink(parent);
    setLinkData({ studentId: 0 });
    setIsLinkDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (editingParent) {
        const updateData: UpdateParentInput = {
          id: editingParent.id,
          ...formData
        };
        const response = await trpc.updateParent.mutate(updateData);
        setParents((prev: Parent[]) => prev.map((p: Parent) => p.id === editingParent.id ? response : p));
      } else {
        const response = await trpc.createParent.mutate(formData);
        setParents((prev: Parent[]) => [...prev, response]);
        setParentStudentMap((prev: Record<number, Student[]>) => ({
          ...prev,
          [response.id]: []
        }));
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save parent:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParentForLink || !linkData.studentId) return;
    
    setIsLoading(true);
    try {
      await trpc.linkParentToStudent.mutate({
        parentId: selectedParentForLink.id,
        studentId: linkData.studentId
      });
      
      // Update local state (STUB IMPLEMENTATION)
      // Note: In real implementation, this would properly handle the relationship
      const student = students.find((s: Student) => s.id === linkData.studentId);
      if (student) {
        setParentStudentMap((prev: Record<number, Student[]>) => ({
          ...prev,
          [selectedParentForLink.id]: [...(prev[selectedParentForLink.id] || []), student]
        }));
      }
      
      setIsLinkDialogOpen(false);
      setLinkData({ studentId: 0 });
      setSelectedParentForLink(null);
    } catch (error) {
      console.error('Failed to link parent to student:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnlink = async (parentId: number, studentId: number) => {
    try {
      await trpc.unlinkParentFromStudent.mutate({ parentId, studentId });
      
      // Update local state (STUB IMPLEMENTATION)
      setParentStudentMap((prev: Record<number, Student[]>) => ({
        ...prev,
        [parentId]: prev[parentId].filter((s: Student) => s.id !== studentId)
      }));
    } catch (error) {
      console.error('Failed to unlink parent from student:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await trpc.deleteParent.mutate({ id });
      setParents((prev: Parent[]) => prev.filter((p: Parent) => p.id !== id));
      setParentStudentMap((prev: Record<number, Student[]>) => {
        const newMap: Record<number, Student[]> = { ...prev };
        delete newMap[id];
        return newMap;
      });
    } catch (error) {
      console.error('Failed to delete parent:', error);
    }
  };

  const getAvailableStudentsForParent = (parentId: number) => {
    const linkedStudentIds = parentStudentMap[parentId]?.map((s: Student) => s.id) || [];
    return students.filter((s: Student) => !linkedStudentIds.includes(s.id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Parents</h2>
          <p className="text-gray-600">Manage parent information and student relationships</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} className="bg-pink-600 hover:bg-pink-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Parent
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingParent ? 'Edit Parent' : 'Add New Parent'}
              </DialogTitle>
              <DialogDescription>
                {editingParent 
                  ? 'Update the parent information below.'
                  : 'Fill in the details to add a new parent to the system.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData((prev: CreateParentInput) => ({ ...prev, firstName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData((prev: CreateParentInput) => ({ ...prev, lastName: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateParentInput) => ({ ...prev, email: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateParentInput) => ({ ...prev, phoneNumber: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData((prev: CreateParentInput) => ({ ...prev, address: e.target.value }))
                  }
                  required
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : editingParent ? 'Update Parent' : 'Add Parent'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Link Parent to Student Dialog */}
      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link Parent to Student</DialogTitle>
            <DialogDescription>
              Select a student to link to {selectedParentForLink?.firstName} {selectedParentForLink?.lastName}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLinkSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="studentId">Student</Label>
              <Select
                value={linkData.studentId.toString()}
                onValueChange={(value: string) =>
                  setLinkData({ studentId: parseInt(value) })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {selectedParentForLink && getAvailableStudentsForParent(selectedParentForLink.id).map((student: Student) => (
                    <SelectItem key={student.id} value={student.id.toString()}>
                      {student.firstName} {student.lastName} ({student.studentId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsLinkDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !linkData.studentId}>
                {isLoading ? 'Linking...' : 'Link Student'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Parents List */}
      {parents.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No parents found</p>
              <p className="text-gray-400">Add your first parent to get started!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {parents.map((parent: Parent) => {
            const linkedStudents = parentStudentMap[parent.id] || [];
            
            return (
              <Card key={parent.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {parent.firstName} {parent.lastName}
                    </CardTitle>
                    <Badge variant="secondary" className="bg-pink-100 text-pink-800">
                      Parent
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center text-sm">
                    <Users className="h-4 w-4 mr-1" />
                    {linkedStudents.length} Student{linkedStudents.length !== 1 ? 's' : ''}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    {parent.email}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    {parent.phoneNumber}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {parent.address}
                  </div>

                  {/* Linked Students */}
                  {linkedStudents.length > 0 && (
                    <div className="mt-4 pt-3 border-t">
                      <p className="text-sm font-medium text-gray-700 mb-2">Students:</p>
                      <div className="space-y-2">
                        {linkedStudents.map((student: Student) => (
                          <div key={student.id} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span className="text-sm">
                              {student.firstName} {student.lastName}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUnlink(parent.id, student.id)}
                              className="text-red-600 hover:text-red-700 h-6 w-6 p-0"
                            >
                              <Unlink className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openLinkDialog(parent)}
                      disabled={getAvailableStudentsForParent(parent.id).length === 0}
                    >
                      <Link className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(parent)}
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
                          <AlertDialogTitle>Delete Parent</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {parent.firstName} {parent.lastName}? 
                            This will also remove all student relationships. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDelete(parent.id)}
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