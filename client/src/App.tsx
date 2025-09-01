import { useState } from 'react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Users, BookOpen, Calendar, Trophy, UserCheck } from 'lucide-react';

// Import components
import { StudentsManagement } from '@/components/StudentsManagement';
import { TeachersManagement } from '@/components/TeachersManagement';
import { CoursesManagement } from '@/components/CoursesManagement';
import { ClassesManagement } from '@/components/ClassesManagement';
import { GradesManagement } from '@/components/GradesManagement';
import { ParentsManagement } from '@/components/ParentsManagement';

function App() {
  const [activeTab, setActiveTab] = useState('students');

  const tabs = [
    { id: 'students', label: 'Students', icon: GraduationCap, color: 'bg-blue-500' },
    { id: 'teachers', label: 'Teachers', icon: Users, color: 'bg-green-500' },
    { id: 'courses', label: 'Courses', icon: BookOpen, color: 'bg-purple-500' },
    { id: 'classes', label: 'Classes', icon: Calendar, color: 'bg-orange-500' },
    { id: 'grades', label: 'Grades', icon: Trophy, color: 'bg-yellow-500' },
    { id: 'parents', label: 'Parents', icon: UserCheck, color: 'bg-pink-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">EduManage</h1>
                <p className="text-sm text-gray-500">School Management System</p>
              </div>
            </div>
            <Badge variant="outline" className="text-blue-600 border-blue-200">
              Academic Year 2024-2025
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Card */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600">
          <CardHeader className="text-white">
            <CardTitle className="text-2xl font-bold">
              Welcome to EduManage! 🎓
            </CardTitle>
            <CardDescription className="text-blue-100 text-base">
              Streamline your school operations with comprehensive student, teacher, and academic management tools.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Management Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 w-full h-auto p-1 bg-white shadow-md rounded-lg">
            {tabs.map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex flex-col items-center space-y-2 p-4 data-[state=active]:bg-gray-50"
              >
                <div className={`p-2 rounded-lg ${tab.color} ${activeTab === tab.id ? 'scale-110' : ''} transition-transform`}>
                  <tab.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm font-medium">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="students" className="space-y-6">
            <StudentsManagement />
          </TabsContent>

          <TabsContent value="teachers" className="space-y-6">
            <TeachersManagement />
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <CoursesManagement />
          </TabsContent>

          <TabsContent value="classes" className="space-y-6">
            <ClassesManagement />
          </TabsContent>

          <TabsContent value="grades" className="space-y-6">
            <GradesManagement />
          </TabsContent>

          <TabsContent value="parents" className="space-y-6">
            <ParentsManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;