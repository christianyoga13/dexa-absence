import { Employee, EmployeeRole, PaginatedResponse } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

export interface EmployeePayload {
  employeeCode?: string;
  fullName: string;
  email?: string;
  password?: string;
  role: EmployeeRole;
  department: string;
  position: string;
  phone?: string | null;
  isActive?: boolean;
}

export function getEmployees(page = 1, limit = 15, search?: string) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search?.trim()) params.set('search', search.trim());

  return apiRequest<PaginatedResponse<Employee>>(
    `${API_ENDPOINTS.employees.base}?${params.toString()}`,
  );
}

export interface CreatedEmployeeResponse extends Employee {
  temporaryPassword?: string;
}

export function getNextEmployeeCode(role: EmployeeRole) {
  const params = new URLSearchParams({ role });
  return apiRequest<{ employeeCode: string }>(
    `${API_ENDPOINTS.employees.nextCode}?${params.toString()}`,
  );
}

export function createEmployee(payload: EmployeePayload) {
  return apiRequest<CreatedEmployeeResponse>(API_ENDPOINTS.employees.base, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateEmployee(id: string, payload: EmployeePayload) {
  return apiRequest<Employee>(API_ENDPOINTS.employees.byId(id), {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
