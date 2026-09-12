import { useEffect, type ReactNode } from "react";

interface FigModalProps {
  open: boolean;
  onClose: () => void;
  width?: number;
  labelledBy: string;
  children: ReactNode;
}

/** Dimmed overlay matching the kit dashboard forms (560× auto, 12px radius). */
export function FigModal({
  open, onClose, width = 560, labelledBy, children,
}: FigModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-[#132649]/25"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="relative max-h-[calc(100vh-2rem)] w-full overflow-y-auto rounded-xl bg-white p-5 shadow-2xl"
        style={{ maxWidth: width }}
      >
        {children}
      </div>
    </div>
  );
}
