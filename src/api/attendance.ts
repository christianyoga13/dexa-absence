import { AttendanceRecord, PaginatedResponse } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

export interface MonitoringFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export function getTodayAttendance() {
  return apiRequest<AttendanceRecord | null>(API_ENDPOINTS.attendance.today);
}

export function getMyAttendanceHistory(page = 1, limit = 10) {
  return apiRequest<PaginatedResponse<AttendanceRecord>>(
    `${API_ENDPOINTS.attendance.myHistory}?page=${page}&limit=${limit}`,
  );
}

export function submitAttendance(
  action: 'clock-in' | 'clock-out',
  photo: File,
  notes?: string,
) {
  const formData = new FormData();
  formData.append('photo', photo);
  if (notes?.trim()) {
    formData.append('notes', notes.trim());
  }

  const endpoint =
    action === 'clock-in'
      ? API_ENDPOINTS.attendance.clockIn
      : API_ENDPOINTS.attendance.clockOut;

  return apiRequest<AttendanceRecord>(endpoint, {
    method: 'POST',
    body: formData,
  });
}

export function getMonitoringAttendance(filters: MonitoringFilters) {
  const params = new URLSearchParams();
  params.set('page', String(filters.page ?? 1));
  params.set('limit', String(filters.limit ?? 15));
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.status) params.set('status', filters.status);
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.set('dateTo', filters.dateTo);

  return apiRequest<PaginatedResponse<AttendanceRecord>>(
    `${API_ENDPOINTS.attendance.monitoring}?${params.toString()}`,
  );
}
