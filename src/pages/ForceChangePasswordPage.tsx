import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { changePassword } from '../api/auth';
import { ApiError } from '../api/client';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import {
  changePasswordSchema,
  FieldErrors,
  toFieldErrors,
} from '../schemas/validation';

export function ForceChangePasswordPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword(
        parsed.data.currentPassword,
        parsed.data.newPassword,
      );
      updateUser(res.user);
      navigate(
        res.user.role === 'HRD_ADMIN' ? '/hrd/monitoring' : '/attendance',
        { replace: true },
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Gagal memperbarui kata sandi',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4 sm:p-6">
      <div className="w-full max-w-md rounded border border-line bg-paper-card p-6 sm:p-8">
        <div className="mb-5 flex items-start gap-3 border-b border-paper-base pb-4">
          <div className="rounded border border-crimson/20 bg-crimson-tint/60 p-2 text-crimson">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-ink">
              Ganti Kata Sandi Sementara
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              Halo <span className="font-semibold text-ink">{user?.fullName}</span>,
              untuk keamanan akun Anda wajib mengganti kata sandi sementara sebelum
              menggunakan portal.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded border border-danger/30 bg-danger-container px-4 py-3 text-sm text-danger-on-container">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Kata Sandi Sementara"
            type="password"
            placeholder="Masukkan kata sandi sementara dari HRD"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={fieldErrors.currentPassword}
            required
          />
          <Input
            label="Kata Sandi Baru"
            type="password"
            placeholder="Min. 8 karakter, 1 kapital, 1 angka, 1 tanda baca"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={fieldErrors.newPassword}
            required
          />
          <Input
            label="Konfirmasi Kata Sandi Baru"
            type="password"
            placeholder="Ulangi kata sandi baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldErrors.confirmPassword}
            required
          />

          <div className="space-y-2 pt-2">
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
              icon={<KeyRound className="h-4 w-4" />}
            >
              Simpan Kata Sandi Baru
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              icon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
            >
              Keluar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
