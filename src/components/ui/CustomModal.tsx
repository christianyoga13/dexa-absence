import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface CustomModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function CustomModal({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}: CustomModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      onClick={onClose}
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B17]/45 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`animate-surface-enter w-full ${maxWidthClass} overflow-hidden rounded border border-[#E0BEC1] bg-white`}
      >
        <div className="flex items-center justify-between border-b border-[#E0BEC1] bg-[#FCF2EB] px-6 py-4">
          <h3
            id="custom-modal-title"
            className="font-display text-base font-semibold text-[#1F1B17]"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#594143] transition-colors duration-100 hover:bg-[#F6ECE6] hover:text-[#1F1B17]"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
