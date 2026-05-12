/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { SubjectsModule } from './components/SubjectsModule';
import { StudentsModule } from './components/StudentsModule';
import { ProfessorsModule } from './components/ProfessorsModule';
import { CalificationModule } from './components/CalificationModule';
import { Toaster } from '@/components/ui/sonner';
import { AuthGuard } from './components/AuthGuard';
import { auth, logout } from './lib/firebase';
import { dataService } from './services/dataService';
import { Subject, Student, Professor, Grade, User } from './types';
import { Loader2, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function AuthenticatedApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        try {
          const profile = await dataService.getUserProfile(
            auth.currentUser.uid,
            auth.currentUser.email || '',
            auth.currentUser.displayName || 'Usuario'
          );
          setUserProfile(profile);
        } catch (error) {
          console.error("Error fetching profile:", error);
        } finally {
          setIsLoadingProfile(false);
        }
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!userProfile) return;

    const unsubscribeSubjects = dataService.subscribeToSubjects((data) => {
      setSubjects(data);
    });
    
    const unsubscribeStudents = dataService.subscribeToStudents((data) => {
      setStudents(data);
    });
    
    const unsubscribeProfessors = dataService.subscribeToProfessors((data) => {
      setProfessors(data);
    });

    // We need the student ID to filter grades if the user is a student
    let unsubscribeGrades = () => {};
    
    if (userProfile.role === 'student') {
      // Wait for students array to populate to find the studentId
      if (students.length > 0) {
        const currentStudent = students.find(s => 
          s.email.trim().toLowerCase() === userProfile.email.trim().toLowerCase() ||
          s.userId === userProfile.uid
        );
        if (currentStudent) {
          unsubscribeGrades = dataService.subscribeToGrades((data) => {
            setGrades(data);
          }, currentStudent.id);
        }
      }
    } else {
      unsubscribeGrades = dataService.subscribeToGrades((data) => {
        setGrades(data);
      });
    }

    return () => {
      unsubscribeSubjects();
      unsubscribeStudents();
      unsubscribeProfessors();
      unsubscribeGrades();
    };
  }, [userProfile, students.length > 0 ? students[0].id : null]);

  if (isLoadingProfile) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard subjects={subjects} students={students} professors={professors} grades={grades} userProfile={userProfile} />;
      case 'subjects':
        return <SubjectsModule subjects={subjects} />;
      case 'students':
        return <StudentsModule students={students} />;
      case 'professors':
        return <ProfessorsModule professors={professors} />;
      case 'grades':
        return <CalificationModule grades={grades} students={students} subjects={subjects} />;
      default:
        return <Dashboard subjects={subjects} students={students} professors={professors} grades={grades} userProfile={userProfile} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Mobile Sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar with mobile classes */}
      <div className={cn(
        "fixed md:static inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out md:translate-x-0 h-full",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={(tab) => { 
            setActiveTab(tab); 
            setIsSidebarOpen(false); 
          }} 
          onLogout={logout} 
          userRole={userProfile?.role} 
        />
      </div>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8 w-full relative">
        <div className="max-w-7xl mx-auto">
          <header className="mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex-wrap gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              {/* Mobile menu toggle */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden shrink-0"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </Button>
              <div className="min-w-0">
                <h1 className="text-xs sm:text-sm font-semibold text-blue-600 uppercase tracking-wider truncate">Institución Universitaria Marco Fidel Suárez</h1>
                <p className="text-slate-500 text-[10px] sm:text-xs truncate">Ingeniería y Arquitectura de Software</p>
              </div>
            </div>
            <div className="flex items-center gap-4 ml-auto w-full md:w-auto justify-between md:justify-end">
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium truncate max-w-[150px]">{auth.currentUser?.displayName}</p>
                  <p className="text-xs text-slate-500 truncate max-w-[150px]">{auth.currentUser?.email}</p>
                </div>
                {auth.currentUser?.photoURL ? (
                  <img src={auth.currentUser.photoURL} alt="Avatar" className="h-8 w-8 sm:h-10 sm:w-10 rounded-full border-2 border-white shadow-sm shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shrink-0">
                    {auth.currentUser?.displayName?.charAt(0) || 'U'}
                  </div>
                )}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={logout} 
                  className="sm:ml-2 text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0"
                  title="Cerrar sesión"
                >
                  <LogOut size={18} />
                </Button>
              </div>
            </div>
          </header>

          {renderContent()}
        </div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthGuard>
      <AuthenticatedApp />
    </AuthGuard>
  );
}
