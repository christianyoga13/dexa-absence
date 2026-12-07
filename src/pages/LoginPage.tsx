import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Clock, Lock, ShieldCheck } from 'lucide-react';
import { ApiError } from '../api/client';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { FieldErrors, loginSchema, toFieldErrors } from '../schemas/validation';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(parsed.data.email, parsed.data.password);
      if (user.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else {
        navigate(user.role === 'HRD_ADMIN' ? '/hrd/monitoring' : '/attendance', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal masuk ke portal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4 sm:p-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded border border-line bg-paper-card md:grid-cols-12">
        <div className="flex flex-col justify-between border-b border-line bg-paper-low p-6 md:col-span-5 md:border-b-0 md:border-r md:p-8">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.avif"
                alt="Dexa Ledger"
                className="h-11 w-11 rounded border border-line object-cover"
              />
              <div>
                <span className="block font-display text-base font-semibold text-ink">
                  Dexa Ledger
                </span>
                <span className="block text-xs text-ink-muted">
                  Portal Absensi WFH & Monitoring HRD
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-line pt-5">
              <div className="flex items-start gap-2.5 text-xs text-ink-muted">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <div>
                  <p className="font-semibold text-ink">Pencatatan Waktu WIB</p>
                  <p>Jam masuk dan pulang tercatat otomatis sesuai waktu server.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-ink-muted">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <div>
                  <p className="font-semibold text-ink">Verifikasi Bukti Foto</p>
                  <p>Unggah atau ambil foto langsung dari kamera perangkat Anda.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-ink-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                <div>
                  <p className="font-semibold text-ink">Kontrol Akses Berbasis Peran</p>
                  <p>Akses terpisah untuk Karyawan WFH dan Admin HRD.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 hidden text-[11px] text-ink-muted md:block">
            Gunakan akun perusahaan yang terdaftar untuk melanjutkan.
          </p>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7">
          <div className="mb-5">
            <h1 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Masuk ke Portal
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Masukkan email dan kata sandi akun karyawan atau admin HRD Anda.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded border border-danger/30 bg-danger-container px-4 py-3 text-sm text-danger-on-container">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Alamat Email"
              type="email"
              placeholder="nama@dexagroup.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              required
            />
            <Input
              label="Kata Sandi"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              required
            />
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
              icon={<Lock className="h-4 w-4" />}
            >
              Masuk ke Portal
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
