import { z } from 'zod';

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const map: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '');
    if (key && !map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

export const loginSchema = z.object({
  email: z
    .email('Format alamat email tidak valid.')
    .trim()
    .min(1, 'Alamat email wajib diisi.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

const baseEmployeeFields = {
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(120, 'Nama lengkap maksimal 120 karakter.'),
  department: z
    .string()
    .trim()
    .min(2, 'Divisi wajib diisi.')
    .max(100, 'Divisi maksimal 100 karakter.'),
  position: z
    .string()
    .trim()
    .min(2, 'Jabatan wajib diisi.')
    .max(100, 'Jabatan maksimal 100 karakter.'),
  phone: z
    .string()
    .trim()
    .max(30, 'Nomor telepon maksimal 30 karakter.')
    .refine(
      (val) => val === '' || /^[0-9+\-\s()]{6,30}$/.test(val),
      'Nomor telepon hanya boleh berisi angka atau simbol +, -, ().',
    ),
  role: z.enum(['EMPLOYEE', 'HRD_ADMIN']),
  isActive: z.boolean(),
};

export const createEmployeeSchema = z.object({
  ...baseEmployeeFields,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Kata sandi sementara wajib diisi.'),
    newPassword: z
      .string()
      .min(8, 'Kata sandi baru minimal 8 karakter.')
      .max(72, 'Kata sandi baru maksimal 72 karakter.')
      .regex(/[A-Z]/, 'Kata sandi baru harus mengandung minimal 1 huruf kapital.')
      .regex(/\d/, 'Kata sandi baru harus mengandung minimal 1 angka.')
      .regex(
        /[^A-Za-z0-9\s]/,
        'Kata sandi baru harus mengandung minimal 1 tanda baca/simbol.',
      ),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'Kata sandi baru harus berbeda dari kata sandi sementara.',
    path: ['newPassword'],
  });

export const updateEmployeeSchema = z.object({
  ...baseEmployeeFields,
  email: z
    .email('Format alamat email tidak valid.')
    .trim()
    .min(1, 'Alamat email wajib diisi.')
    .max(150, 'Alamat email maksimal 150 karakter.'),
  employeeCode: z
    .string()
    .trim()
    .min(2, 'NIP wajib diisi.')
    .max(30, 'NIP maksimal 30 karakter.'),
  password: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || (val.length >= 8 && val.length <= 72),
      'Kata sandi baru minimal 8 dan maksimal 72 karakter.',
    ),
});

export const attendanceNotesSchema = z.object({
  notes: z
    .string()
    .trim()
    .max(500, 'Catatan aktivitas maksimal 500 karakter.'),
});
