import type { ReactNode } from "react";

import PrimaryButton from "./PrimaryButton";

interface ConfirmDialogProps {
  open: boolean;

  title: string;

  description: string;

  confirmText?: string;

  cancelText?: string;

  icon?: ReactNode;

  danger?: boolean;

  loading?: boolean;

  onConfirm: () => void;

  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  icon,
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {icon && (
          <div className="mb-5 flex justify-center text-cyan-400">
            {icon}
          </div>
        )}

        <h2 className="text-xl font-semibold text-white">
          {title}
        </h2>

        <p className="mt-3 text-slate-400">
          {description}
        </p>

        <div className="mt-8 flex justify-end gap-3">
          <PrimaryButton
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </PrimaryButton>

          <PrimaryButton
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}