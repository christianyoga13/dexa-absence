import { ENV } from '../config/env';

const base = ENV.apiPrefix;

export const API_ENDPOINTS = {
  auth: {
    me: `${base}/auth/me`,
    login: `${base}/auth/login`,
    refresh: `${base}/auth/refresh`,
    changePassword: `${base}/auth/change-password`,
    logout: `${base}/auth/logout`,
  },
  attendance: {
    today: `${base}/attendance/today`,
    myHistory: `${base}/attendance/my-history`,
    clockIn: `${base}/attendance/clock-in`,
    clockOut: `${base}/attendance/clock-out`,
    monitoring: `${base}/attendance/monitoring`,
    proof: (filename: string) => `${base}/attendance/proof/${filename}`,
  },
  employees: {
    base: `${base}/employees`,
    nextCode: `${base}/employees/next-code`,
    byId: (id: string) => `${base}/employees/${id}`,
  },
} as const;
