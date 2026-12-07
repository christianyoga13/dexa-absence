import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Edit2, Plus, Search } from 'lucide-react';
import { ApiError } from '../api/client';
import {
  createEmployee,
  getEmployees,
  getNextEmployeeCode,
  updateEmployee,
} from '../api/employees';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { CustomModal } from '../components/ui/CustomModal';
import { CustomTable, TableColumn } from '../components/ui/CustomTable';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useDebounce } from '../hooks/useDebounce';
import {
  createEmployeeSchema,
  FieldErrors,
  toFieldErrors,
  updateEmployeeSchema,
} from '../schemas/validation';
import { Employee, EmployeeRole } from '../types';

interface EmployeeFormState {
  employeeCode: string;
  fullName: string;
  email: string;
  password: string;
  role: EmployeeRole;
  department: string;
  position: string;
  phone: string;
  isActive: boolean;
}

const emptyForm: EmployeeFormState = {
  employeeCode: '',
  fullName: '',
  email: '',
  password: '',
  role: 'EMPLOYEE',
  department: '',
  position: '',
  phone: '',
  isActive: true,
};

export function EmployeeMasterPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [nextEmployeeCode, setNextEmployeeCode] = useState('');
  const [form, setForm] = useState<EmployeeFormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [createdCredential, setCreatedCredential] = useState<{
    fullName: string;
    employeeCode: string;
    email: string;
    temporaryPassword: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEmployees(page, 15, debouncedSearch);
      setEmployees(res.items);
      setTotalPages(res.meta.totalPages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data karyawan');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    if (!modalOpen || editingEmployee) return;
    let active = true;
    setNextEmployeeCode('');
    getNextEmployeeCode(form.role)
      .then((res) => {
        if (active) setNextEmployeeCode(res.employeeCode);
      })
      .catch(() => {
        if (active) setNextEmployeeCode('');
      });
    return () => {
      active = false;
    };
  }, [modalOpen, editingEmployee, form.role]);

  const openCreateModal = () => {
    setEditingEmployee(null);
    setForm(emptyForm);
    setFieldErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setForm({
      employeeCode: emp.employeeCode,
      fullName: emp.fullName,
      email: emp.email,
      password: '',
      role: emp.role,
      department: emp.department,
      position: emp.position,
      phone: emp.phone || '',
      isActive: emp.isActive,
    });
    setFieldErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const schema = editingEmployee ? updateEmployeeSchema : createEmployeeSchema;
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setSaving(true);
    try {
      if (editingEmployee) {
        const data = parsed.data as ReturnType<typeof updateEmployeeSchema.parse>;
        await updateEmployee(editingEmployee.id, {
          employeeCode: data.employeeCode,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
          department: data.department,
          position: data.position,
          phone: data.phone || null,
          isActive: data.isActive,
          ...(data.password ? { password: data.password } : {}),
        });
      } else {
        const data = parsed.data as ReturnType<typeof createEmployeeSchema.parse>;
        const created = await createEmployee({
          fullName: data.fullName,
          role: data.role,
          department: data.department,
          position: data.position,
          phone: data.phone || undefined,
          isActive: data.isActive,
        });
        if (created.temporaryPassword) {
          setCopied(false);
          setCreatedCredential({
            fullName: created.fullName,
            employeeCode: created.employeeCode,
            email: created.email,
            temporaryPassword: created.temporaryPassword,
          });
        }
      }
      setModalOpen(false);
      await fetchEmployees();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan data karyawan');
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<Employee>[] = [
    {
      key: 'code',
      header: 'NIP',
      render: (e) => (
        <span className="tabular-mono text-xs font-medium text-ink">
          {e.employeeCode}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Karyawan',
      render: (e) => (
        <div>
          <p className="font-semibold text-ink">{e.fullName}</p>
          <p className="text-xs text-ink-muted">{e.email}</p>
        </div>
      ),
    },
    {
      key: 'dept',
      header: 'Divisi & Jabatan',
      render: (e) => (
        <div>
          <p className="text-ink">{e.department}</p>
          <p className="text-xs text-ink-muted">{e.position}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      render: (e) => (
        <StatusBadge
          label={e.role === 'HRD_ADMIN' ? 'Admin HRD' : 'Karyawan'}
          tone={e.role === 'HRD_ADMIN' ? 'info' : 'neutral'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <StatusBadge
          label={e.isActive ? 'Aktif' : 'Nonaktif'}
          tone={e.isActive ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (e) => (
        <Button
          variant="secondary"
          size="sm"
          icon={<Edit2 className="h-3.5 w-3.5" />}
          onClick={() => openEditModal(e)}
        >
          Ubah
        </Button>
      ),
    },
  ];

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-lg font-semibold text-ink sm:text-xl">
              Data Induk Karyawan
            </h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              Kelola akun karyawan, peran akses, serta divisi dan jabatan.
            </p>
          </div>
          <Button icon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
            Tambah Karyawan
          </Button>
        </div>

        <div className="flex flex-col gap-3 rounded border border-line bg-paper-card p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:max-w-md">
            <Input
              placeholder="Cari nama, NIP, email, atau divisi..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-ink-muted" />
          </div>
          <span className="tabular-mono text-xs font-semibold text-ink-muted">
            Menampilkan {employees.length} karyawan (Halaman {page} dari {totalPages})
          </span>
        </div>

        {error && (
          <div className="rounded border border-danger/30 bg-danger-container px-4 py-3 text-sm text-danger-on-container">
            {error}
          </div>
        )}

        <CustomTable
          columns={columns}
          data={employees}
          rowKey={(e) => e.id}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage="Tidak ada data karyawan."
          renderMobileRow={(e) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="tabular-mono text-[11px] font-semibold text-ink-muted">
                    {e.employeeCode}
                  </span>
                  <p className="font-semibold text-ink">{e.fullName}</p>
                  <p className="text-xs text-ink-muted">{e.email}</p>
                </div>
                <StatusBadge
                  label={e.isActive ? 'Aktif' : 'Nonaktif'}
                  tone={e.isActive ? 'success' : 'danger'}
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-paper-base pt-2">
                <div className="text-xs text-ink-muted">
                  <span className="font-medium text-ink">{e.department}</span> •{' '}
                  {e.position}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Edit2 className="h-3.5 w-3.5" />}
                  onClick={() => openEditModal(e)}
                >
                  Ubah
                </Button>
              </div>
            </div>
          )}
        />
      </div>

      <CustomModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? 'Ubah Data Karyawan' : 'Tambah Karyawan'}
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {formError && (
            <div className="rounded border border-danger/30 bg-danger-container px-3 py-2 text-xs text-danger-on-container">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="NIP / Kode Karyawan"
              placeholder={editingEmployee ? 'EMP-003' : 'Memuat NIP...'}
              value={editingEmployee ? form.employeeCode : nextEmployeeCode}
              onChange={(e) =>
                setForm({ ...form, employeeCode: e.target.value })
              }
              error={fieldErrors.employeeCode}
              disabled={!editingEmployee}
              required={Boolean(editingEmployee)}
            />
            <Input
              label="Nama Lengkap"
              placeholder="Dewi Lestari"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              error={fieldErrors.fullName}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {editingEmployee ? (
              <Input
                label="Alamat Email"
                type="email"
                placeholder="dewi@dexagroup.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={fieldErrors.email}
                required
              />
            ) : (
              <Input
                label="Alamat Email"
                type="text"
                placeholder="Otomatis dari nama depan (@dexagroup.com)"
                value={
                  form.fullName.trim()
                    ? `${form.fullName
                        .trim()
                        .split(/\s+/)[0]
                        .toLowerCase()
                        .replace(/[^a-z0-9]/g, '') || 'employee'}@dexagroup.com`
                    : ''
                }
                disabled
              />
            )}
            {editingEmployee ? (
              <Input
                label="Kata Sandi Baru (opsional)"
                type="password"
                placeholder="Kosongkan jika tetap"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                error={fieldErrors.password}
                maxLength={72}
              />
            ) : (
              <Input
                label="Kata Sandi Sementara"
                type="text"
                value=""
                placeholder="Dibuat otomatis oleh sistem"
                disabled
              />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Divisi"
              placeholder="Engineering"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              error={fieldErrors.department}
              required
            />
            <Input
              label="Jabatan"
              placeholder="Backend Developer"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              error={fieldErrors.position}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nomor Telepon"
              placeholder="08123456789"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              error={fieldErrors.phone}
            />
            <Select
              label="Peran"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as EmployeeRole })
              }
              options={[
                { label: 'Karyawan', value: 'EMPLOYEE' },
                { label: 'Admin HRD', value: 'HRD_ADMIN' },
              ]}
            />
          </div>

          {editingEmployee && (
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 rounded border-line-strong text-crimson focus:ring-crimson"
              />
              Akun Karyawan Aktif
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              {editingEmployee ? 'Simpan Perubahan' : 'Simpan Data Karyawan'}
            </Button>
          </div>
        </form>
      </CustomModal>

      <CustomModal
        open={Boolean(createdCredential)}
        onClose={() => setCreatedCredential(null)}
        title="Akun Karyawan Berhasil Dibuat"
      >
        {createdCredential && (
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              Simpan dan berikan kredensial sementara ini kepada{' '}
              <span className="font-semibold text-ink">
                {createdCredential.fullName}
              </span>
              . Karyawan akan diminta mengganti kata sandi saat login pertama.
            </p>
            <div className="space-y-2 rounded border border-line bg-paper-low p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">NIP</span>
                <span className="tabular-mono font-semibold text-ink">
                  {createdCredential.employeeCode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">Email</span>
                <span className="tabular-mono font-medium text-ink">
                  {createdCredential.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
                <span className="text-xs font-semibold text-ink-muted">
                  Kata Sandi Sementara
                </span>
                <span className="tabular-mono rounded-sm bg-paper-card px-2 py-0.5 font-semibold text-crimson">
                  {createdCredential.temporaryPassword}
                </span>
              </div>
            </div>
            <p className="text-xs text-danger">
              Kata sandi sementara ini hanya ditampilkan satu kali.
            </p>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button
                type="button"
                variant="secondary"
                icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                onClick={() => {
                  const text = `NIP: ${createdCredential.employeeCode}\nEmail: ${createdCredential.email}\nPassword Sementara: ${createdCredential.temporaryPassword}`;
                  void navigator.clipboard.writeText(text);
                  setCopied(true);
                }}
              >
                {copied ? 'Tersalin' : 'Salin Kredensial'}
              </Button>
              <Button
                type="button"
                onClick={() => setCreatedCredential(null)}
              >
                Tutup
              </Button>
            </div>
          </div>
        )}
      </CustomModal>
    </Layout>
  );
}
