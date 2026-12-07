import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Eye, RotateCcw, Search, Users } from 'lucide-react';
import { getMonitoringAttendance } from '../api/attendance';
import { ApiError, resolveProofUrl } from '../api/client';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { CustomModal } from '../components/ui/CustomModal';
import { CustomTable, TableColumn } from '../components/ui/CustomTable';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { StatCard } from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useDebounce } from '../hooks/useDebounce';
import { AttendanceRecord } from '../types';
import { formatDateId, formatTimeWib } from '../utils/format';

export function MonitoringAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    title: string;
    notes?: string | null;
  } | null>(null);

  const fetchMonitoring = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMonitoringAttendance({
        page,
        limit: 15,
        search: debouncedSearch,
        status,
        dateFrom,
        dateTo,
      });
      setRecords(res.items);
      setTotal(res.meta.total);
      setTotalPages(res.meta.totalPages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data monitoring');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, dateFrom, dateTo]);

  useEffect(() => {
    fetchMonitoring();
  }, [fetchMonitoring]);

  const completedCount = records.filter((r) => r.status === 'COMPLETED').length;
  const activeCount = records.filter((r) => r.status === 'CLOCKED_IN').length;

  const columns: TableColumn<AttendanceRecord>[] = [
    {
      key: 'employee',
      header: 'Karyawan',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.employeeName}</p>
          <p className="text-xs text-ink-muted">
            <span className="tabular-mono">{r.employeeCode}</span> • {r.department}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Tanggal',
      render: (r) => (
        <span className="tabular-mono text-xs font-medium text-ink">
          {formatDateId(r.attendanceDate)}
        </span>
      ),
    },
    {
      key: 'clockIn',
      header: 'Absen Masuk',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="tabular-mono text-xs">{formatTimeWib(r.clockInAt)}</span>
          <button
            type="button"
            onClick={() =>
              setPreviewPhoto({
                url: resolveProofUrl(r.clockInPhotoUrl),
                title: `${r.employeeName} — Bukti Masuk (${formatDateId(r.attendanceDate)})`,
                notes: r.clockInNotes,
              })
            }
            className="inline-flex items-center gap-1 rounded-sm border border-crimson/20 bg-crimson-tint/50 px-2 py-0.5 text-xs font-semibold text-crimson transition-colors duration-100 hover:bg-crimson-tint"
          >
            <Eye className="h-3.5 w-3.5" />
            Bukti Foto
          </button>
        </div>
      ),
    },
    {
      key: 'clockOut',
      header: 'Absen Pulang',
      render: (r) =>
        r.clockOutAt ? (
          <div className="flex items-center gap-2">
            <span className="tabular-mono text-xs">{formatTimeWib(r.clockOutAt)}</span>
            {r.clockOutPhotoUrl && (
              <button
                type="button"
                onClick={() =>
                  setPreviewPhoto({
                    url: resolveProofUrl(r.clockOutPhotoUrl!),
                    title: `${r.employeeName} — Bukti Pulang (${formatDateId(r.attendanceDate)})`,
                    notes: r.clockOutNotes,
                  })
                }
                className="inline-flex items-center gap-1 rounded-sm border border-line bg-paper-low px-2 py-0.5 text-xs font-semibold text-ink-muted transition-colors duration-100 hover:bg-paper-base hover:text-ink"
              >
                <Eye className="h-3.5 w-3.5" />
                Bukti Foto
              </button>
            )}
          </div>
        ) : (
          <span className="text-ink-muted">-</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge
          label={r.status === 'COMPLETED' ? 'Selesai' : 'Sedang WFH'}
          tone={r.status === 'COMPLETED' ? 'success' : 'warning'}
        />
      ),
    },
  ];

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-xl font-semibold text-ink">
                Monitoring Absensi WFH
              </h1>
              <StatusBadge label="Baca Saja" tone="info" />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Pantau catatan kehadiran WFH karyawan beserta verifikasi bukti foto.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Catatan Sesuai Filter"
            value={total}
            subtitle="Seluruh rentang terpilih"
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            title="Sedang Bertugas (WFH)"
            value={activeCount}
            subtitle="Pada halaman ini"
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            title="Absensi Selesai"
            value={completedCount}
            subtitle="Pada halaman ini"
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
        </div>

        <div className="space-y-3 rounded border border-line bg-paper-card p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Input
                label="Cari Karyawan"
                placeholder="Nama, NIP, divisi..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
              <Search className="pointer-events-none absolute right-3 top-8 h-4 w-4 text-ink-muted" />
            </div>
            <Select
              label="Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={[
                { label: 'Semua Status', value: '' },
                { label: 'Sedang WFH', value: 'CLOCKED_IN' },
                { label: 'Selesai', value: 'COMPLETED' },
              ]}
            />
            <div>
              <Input
                label="Dari Tanggal"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <Input
                label="Sampai Tanggal"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
          {(search || status || dateFrom || dateTo) && (
            <div className="flex justify-end border-t border-paper-base pt-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setSearch('');
                  setStatus('');
                  setDateFrom('');
                  setDateTo('');
                  setPage(1);
                }}
              >
                Reset Filter
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded border border-danger/30 bg-danger-container px-4 py-3 text-sm text-danger-on-container">
            {error}
          </div>
        )}

        <CustomTable
          columns={columns}
          data={records}
          rowKey={(r) => r.id}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage="Tidak ada catatan absensi yang sesuai dengan filter."
          renderMobileRow={(r) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">{r.employeeName}</p>
                  <p className="text-xs text-ink-muted">
                    <span className="tabular-mono">{r.employeeCode}</span> •{' '}
                    {r.department}
                  </p>
                </div>
                <StatusBadge
                  label={r.status === 'COMPLETED' ? 'Selesai' : 'Sedang WFH'}
                  tone={r.status === 'COMPLETED' ? 'success' : 'warning'}
                />
              </div>
              <p className="tabular-mono text-xs font-medium text-ink-muted">
                {formatDateId(r.attendanceDate)}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded border border-line bg-paper-low p-2">
                  <span className="block text-[11px] font-semibold text-ink-muted">
                    Masuk
                  </span>
                  <span className="tabular-mono mt-0.5 block font-medium text-ink">
                    {formatTimeWib(r.clockInAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewPhoto({
                        url: resolveProofUrl(r.clockInPhotoUrl),
                        title: `${r.employeeName} — Bukti Masuk (${formatDateId(r.attendanceDate)})`,
                        notes: r.clockInNotes,
                      })
                    }
                    className="mt-1 inline-flex items-center gap-1 font-semibold text-crimson"
                  >
                    <Eye className="h-3 w-3" />
                    Bukti Foto
                  </button>
                </div>
                <div className="rounded border border-line bg-paper-low p-2">
                  <span className="block text-[11px] font-semibold text-ink-muted">
                    Pulang
                  </span>
                  <span className="tabular-mono mt-0.5 block font-medium text-ink">
                    {r.clockOutAt ? formatTimeWib(r.clockOutAt) : '-'}
                  </span>
                  {r.clockOutPhotoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPhoto({
                          url: resolveProofUrl(r.clockOutPhotoUrl!),
                          title: `${r.employeeName} — Bukti Pulang (${formatDateId(r.attendanceDate)})`,
                          notes: r.clockOutNotes,
                        })
                      }
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-ink-muted"
                    >
                      <Eye className="h-3 w-3" />
                      Bukti Foto
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        />
      </div>

      <CustomModal
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
        title={previewPhoto?.title || 'Bukti Foto WFH'}
      >
        {previewPhoto && (
          <div className="space-y-3">
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              crossOrigin="use-credentials"
              className="max-h-[60vh] w-full rounded border border-line bg-paper-low object-contain"
            />
            {previewPhoto.notes && (
              <div className="rounded border border-line bg-paper-low p-3 text-sm text-ink">
                <span className="font-semibold">Catatan: </span>
                {previewPhoto.notes}
              </div>
            )}
          </div>
        )}
      </CustomModal>
    </Layout>
  );
}
