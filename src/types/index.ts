export type EmployeeRole = 'EMPLOYEE' | 'HRD_ADMIN';

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  role: EmployeeRole;
  department: string;
  position: string;
  phone: string | null;
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type AttendanceStatus = 'CLOCKED_IN' | 'COMPLETED';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  attendanceDate: string;
  clockInAt: string;
  clockInPhotoUrl: string;
  clockInNotes: string | null;
  clockOutAt: string | null;
  clockOutPhotoUrl: string | null;
  clockOutNotes: string | null;
  status: AttendanceStatus;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
