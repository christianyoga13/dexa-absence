const WIB_TZ = 'Asia/Jakarta';

export function formatTimeWib(iso: string | null, withSeconds = false): string {
  if (!iso) return '-';
  const formatted = new Date(iso).toLocaleTimeString('id-ID', {
    timeZone: WIB_TZ,
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: false,
  });
  return `${formatted.replace(/\./g, ':')} WIB`;
}

export function formatLiveClockWib(date: Date): string {
  const formatted = date.toLocaleTimeString('id-ID', {
    timeZone: WIB_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${formatted.replace(/\./g, ':')} WIB`;
}

export function formatDateId(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00+07:00`).toLocaleDateString('id-ID', {
    timeZone: WIB_TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
