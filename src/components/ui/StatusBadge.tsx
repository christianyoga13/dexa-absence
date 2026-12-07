type BadgeTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-[#99EFE5] text-[#006F67] border-[#006A63]/20',
  warning: 'bg-[#F0E6E0] text-[#1F1B17] border-[#8C7072]/30',
  info: 'bg-[#FDDADC] text-[#780026] border-[#780026]/20',
  danger: 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/20',
  neutral: 'bg-[#F6ECE6] text-[#594143] border-[#E0BEC1]',
};

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
}
