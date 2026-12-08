import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Image as ImageIcon, LogIn, LogOut } from 'lucide-react';
import {
  getMyAttendanceHistory,
  getTodayAttendance,
  submitAttendance,
} from '../api/attendance';
import { ApiError, resolveProofUrl } from '../api/client';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { CustomModal } from '../components/ui/CustomModal';
import { CustomTable, TableColumn } from '../components/ui/CustomTable';
import { PhotoCaptureUpload } from '../components/ui/PhotoCaptureUpload';
import { StatusBadge } from '../components/ui/StatusBadge';
import { attendanceNotesSchema } from '../schemas/validation';
import { AttendanceRecord } from '../types';
import {
  formatDateId,
  formatLiveClockWib,
  formatTimeWib,
} from '../utils/format';

const MIN_CLOCK_OUT_MS = 4 * 60 * 60 * 1000;

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function WfhAttendancePage() {
  const [now, setNow] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = useCallback(async (targetPage = page) => {
    setLoading(true);
    try {
      const [today, hist] = await Promise.all([
        getTodayAttendance(),
        getMyAttendanceHistory(targetPage, 10),
      ]);
      setTodayRecord(today);
      setHistory(hist.items);
      setTotalPages(hist.meta.totalPages);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Gagal memuat data absensi',
      });
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadData(page);
  }, [loadData, page]);

  const handleAttendanceSubmit = async (action: 'clock-in' | 'clock-out') => {
    if (action === 'clock-out' && isClockOutLocked) {
      setFeedback({
        type: 'error',
        message: 'Absen pulang hanya dapat dilakukan minimal 4 jam setelah absen masuk.',
      });
      return;
    }

    if (!photoFile) {
      setFeedback({
        type: 'error',
        message: 'Harap unggah atau ambil bukti foto WFH terlebih dahulu.',
      });
      return;
    }

    const parsedNotes = attendanceNotesSchema.safeParse({ notes });
    if (!parsedNotes.success) {
      setFeedback({
        type: 'error',
        message: parsedNotes.error.issues[0]?.message || 'Catatan tidak valid.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await submitAttendance(action, photoFile, parsedNotes.data.notes);

      setPhotoFile(null);
      setNotes('');
      await loadData(1);
      setPage(1);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Gagal mengirim data absensi',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const columns: TableColumn<AttendanceRecord>[] = [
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
      header: 'Masuk',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="tabular-mono text-xs">{formatTimeWib(r.clockInAt, true)}</span>
          <button
            type="button"
            onClick={() =>
              setPreviewPhoto({
                url: resolveProofUrl(r.clockInPhotoUrl),
                title: `Bukti Foto Masuk (${formatDateId(r.attendanceDate)})`,
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-crimson hover:text-crimson-container hover:underline"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Foto
          </button>
        </div>
      ),
    },
    {
      key: 'clockOut',
      header: 'Pulang',
      render: (r) =>
        r.clockOutAt ? (
          <div className="flex items-center gap-2">
            <span className="tabular-mono text-xs">{formatTimeWib(r.clockOutAt, true)}</span>
            {r.clockOutPhotoUrl && (
              <button
                type="button"
                onClick={() =>
                  setPreviewPhoto({
                    url: resolveProofUrl(r.clockOutPhotoUrl!),
                    title: `Bukti Foto Pulang (${formatDateId(r.attendanceDate)})`,
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-crimson hover:text-crimson-container hover:underline"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Foto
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

  const canClockIn = !todayRecord;
  const canClockOut = todayRecord?.status === 'CLOCKED_IN';
  const isDoneToday = todayRecord?.status === 'COMPLETED';
  const liveClock = formatLiveClockWib(now);

  const earliestClockOutMs = todayRecord?.clockInAt
    ? new Date(todayRecord.clockInAt).getTime() + MIN_CLOCK_OUT_MS
    : 0;
  const remainingClockOutMs = canClockOut
    ? Math.max(0, earliestClockOutMs - now.getTime())
    : 0;
  const isClockOutLocked = canClockOut && remainingClockOutMs > 0;

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-col justify-between gap-3 rounded border border-line bg-paper-card p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h1 className="font-display text-lg font-semibold text-ink sm:text-xl">
              Absensi Harian WFH
            </h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              Catat waktu masuk dan pulang beserta bukti foto saat bekerja dari rumah.
            </p>
          </div>
          <div className="rounded border border-line bg-paper-low px-4 py-2.5 text-left sm:text-right">
            <div className="flex items-center gap-2 text-teal sm:justify-end">
              <Clock className="h-4 w-4" />
              <span className="tabular-mono text-base font-medium text-ink sm:text-lg">
                {liveClock}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-ink-muted">
              {now.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-teal/30 bg-teal-container text-teal-on-container'
                : 'border-danger/30 bg-danger-container text-danger-on-container'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded border border-line bg-paper-card p-4 sm:p-5 lg:col-span-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-paper-base pb-3">
              <h2 className="font-display text-base font-semibold text-ink">
                Pencatatan Absensi Hari Ini
              </h2>
              {todayRecord ? (
                <StatusBadge
                  label={isDoneToday ? 'Selesai Hari Ini' : 'Sedang WFH'}
                  tone={isDoneToday ? 'success' : 'warning'}
                />
              ) : (
                <StatusBadge label="Belum Absen Masuk" tone="neutral" />
              )}
            </div>

            {isDoneToday ? (
              <div className="flex flex-col items-center justify-center rounded border border-teal/20 bg-teal-container/40 p-5 text-center sm:p-8">
                <CheckCircle2 className="h-10 w-10 text-teal" />
                <p className="mt-3 font-display text-sm font-semibold text-ink">
                  Absensi WFH hari ini telah lengkap tercatat
                </p>
                <p className="tabular-mono mt-1 text-xs text-teal-on-container">
                  Masuk: {formatTimeWib(todayRecord.clockInAt, true)}
                  <span className="hidden sm:inline"> • </span>
                  <br className="sm:hidden" />
                  Pulang: {formatTimeWib(todayRecord.clockOutAt, true)}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <PhotoCaptureUpload file={photoFile} onChange={setPhotoFile} />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-ink-muted">
                    Catatan Aktivitas WFH (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      canClockIn
                        ? 'Contoh: Memulai pengerjaan modul laporan dari rumah...'
                        : 'Contoh: Menyelesaikan integrasi API dan sinkronisasi harian...'
                    }
                    className="w-full rounded border border-line bg-paper-card px-3 py-2 text-sm text-ink placeholder-line-strong transition-colors duration-100 focus:border-line-strong focus:outline-none focus:ring-1 focus:ring-line-strong"
                  />
                </div>

                {canClockIn && (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    loading={submitting}
                    onClick={() => handleAttendanceSubmit('clock-in')}
                    icon={<LogIn className="h-4 w-4" />}
                  >
                    Catat Absen Masuk
                  </Button>
                )}

                {canClockOut && (
                  <div className="space-y-2.5">
                    {isClockOutLocked && (
                      <div className="rounded border border-line bg-paper-low px-3.5 py-2.5 text-xs text-ink-muted">
                        <p className="font-semibold text-ink">
                          Absen pulang tersedia mulai pukul{' '}
                          <span className="tabular-mono">
                            {formatTimeWib(new Date(earliestClockOutMs).toISOString())}
                          </span>
                        </p>
                        <p className="mt-0.5">
                          Minimal 4 jam setelah absen masuk • Sisa waktu:{' '}
                          <span className="tabular-mono font-semibold text-crimson">
                            {formatCountdown(remainingClockOutMs)}
                          </span>
                        </p>
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="danger"
                      size="lg"
                      className="w-full"
                      disabled={isClockOutLocked}
                      loading={submitting}
                      onClick={() => handleAttendanceSubmit('clock-out')}
                      icon={<LogOut className="h-4 w-4" />}
                    >
                      Catat Absen Pulang
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="rounded border border-line bg-paper-card p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-ink">
                  Ringkasan Status Hari Ini
                </h3>
                {todayRecord ? (
                  <StatusBadge
                    label={isDoneToday ? 'Selesai' : 'Sedang WFH'}
                    tone={isDoneToday ? 'success' : 'warning'}
                  />
                ) : (
                  <StatusBadge label="Belum Absen" tone="neutral" />
                )}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded border border-line bg-paper-low p-3">
                  <dt className="font-semibold text-ink-muted">Jam Masuk</dt>
                  <dd className="tabular-mono mt-1 text-sm font-medium text-ink">
                    {todayRecord ? formatTimeWib(todayRecord.clockInAt) : '-'}
                  </dd>
                </div>
                <div className="rounded border border-line bg-paper-low p-3">
                  <dt className="font-semibold text-ink-muted">Jam Pulang</dt>
                  <dd className="tabular-mono mt-1 text-sm font-medium text-ink">
                    {todayRecord ? formatTimeWib(todayRecord.clockOutAt) : '-'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-display text-base font-semibold text-ink">
                Riwayat Absensi Saya
              </h2>
              <CustomTable
                columns={columns}
                data={history}
                rowKey={(r) => r.id}
                loading={loading}
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                emptyMessage="Belum ada riwayat absensi WFH."
                renderMobileRow={(r) => (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="tabular-mono text-xs font-semibold text-ink">
                        {formatDateId(r.attendanceDate)}
                      </span>
                      <StatusBadge
                        label={r.status === 'COMPLETED' ? 'Selesai' : 'Sedang WFH'}
                        tone={r.status === 'COMPLETED' ? 'success' : 'warning'}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded border border-line bg-paper-low p-2">
                        <span className="block text-[11px] font-semibold text-ink-muted">
                          Masuk
                        </span>
                        <span className="tabular-mono mt-0.5 block font-medium text-ink">
                          {formatTimeWib(r.clockInAt, true)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewPhoto({
                              url: resolveProofUrl(r.clockInPhotoUrl),
                              title: `Bukti Foto Masuk (${formatDateId(r.attendanceDate)})`,
                            })
                          }
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-crimson"
                        >
                          <ImageIcon className="h-3 w-3" />
                          Lihat Foto
                        </button>
                      </div>
                      <div className="rounded border border-line bg-paper-low p-2">
                        <span className="block text-[11px] font-semibold text-ink-muted">
                          Pulang
                        </span>
                        <span className="tabular-mono mt-0.5 block font-medium text-ink">
                          {r.clockOutAt ? formatTimeWib(r.clockOutAt, true) : '-'}
                        </span>
                        {r.clockOutPhotoUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhoto({
                                url: resolveProofUrl(r.clockOutPhotoUrl!),
                                title: `Bukti Foto Pulang (${formatDateId(r.attendanceDate)})`,
                              })
                            }
                            className="mt-1 inline-flex items-center gap-1 font-semibold text-crimson"
                          >
                            <ImageIcon className="h-3 w-3" />
                            Lihat Foto
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <CustomModal
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
        title={previewPhoto?.title || 'Bukti Foto WFH'}
      >
        {previewPhoto && (
          <img
            src={previewPhoto.url}
            alt={previewPhoto.title}
            crossOrigin="use-credentials"
            className="max-h-[65vh] w-full rounded border border-line object-contain"
          />
        )}
      </CustomModal>
    </Layout>
  );
}
