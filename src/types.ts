export type UserRole = 'ADMIN' | 'LECTURER' | 'STUDENT';
export type UserStatus = 'PENDING' | 'ACTIVE';
export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type VacancyStatus = 'OPEN' | 'CLOSED';

export interface User {
  id: string; // Nim or Nip or Email for admin
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  nim?: string;
  nip?: string;
  password?: string; // Kept secure on server
  phoneNumber?: string;
}

export interface Vacancy {
  id: string;
  title: string;
  courseCode: string;
  description: string;
  requirements: string[];
  lecturerId: string;
  lecturerName: string;
  quota?: number;
  status: VacancyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  studentId: string;
  studentName: string;
  studentNim: string;
  studentGpa: number; // GPA / IPK
  cvFileName: string;
  cvData: string; // Base64 encoded or content placeholder
  transcriptFileName: string;
  transcriptData: string; // Base64 encoded or content placeholder
  certificateFileName: string;
  certificateData: string; // Base64 or placeholder
  status: ApplicationStatus;
  notes?: string;
  appliedAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalLecturers: number;
  totalVacancies: number;
  totalApplications: number;
  pendingUsers: number;
}
