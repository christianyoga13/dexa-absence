import { Employee } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

export function getCurrentUser() {
  return apiRequest<Employee>(API_ENDPOINTS.auth.me);
}

export function loginWithCredentials(email: string, password: string) {
  return apiRequest<{ user: Employee }>(API_ENDPOINTS.auth.login, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiRequest<{ user: Employee }>(API_ENDPOINTS.auth.changePassword, {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function logoutSession() {
  return apiRequest<{ loggedOut: boolean }>(API_ENDPOINTS.auth.logout, {
    method: 'POST',
  });
}
