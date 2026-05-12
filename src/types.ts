export type UserRole = 'admin' | 'professor' | 'student';

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  professorId?: string;
  description: string;
  career: string;
}

export interface Student {
  id: string;
  userId: string;
  name: string;
  enrollmentId: string;
  career: string;
  semester: number;
  email: string;
  contact: string;
}

export interface Professor {
  id: string;
  userId: string;
  name: string;
  documentId: string;
  career: string;
  email: string;
  contact: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  partial1: number;
  partial2: number;
  final: number;
  average: number;
  status: 'approved' | 'failed';
  semester: string;
}

export interface AcademicReport {
  studentId: string;
  studentName: string;
  grades: (Grade & { subjectName: string })[];
  overallAverage: number;
}
