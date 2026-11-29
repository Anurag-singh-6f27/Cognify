import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ImageOff, X } from "lucide-react";

import PrimaryButton from "./ui/PrimaryButton";
import { THUMBNAILS } from "../utils/courseThumbnails";

interface Props {
  open: boolean;
  /** currently chosen file name, if any */
  selected: string | null;
  onSelect: (key: string) => void;
  onClose: () => void;
}

/** Modal grid of the images in src/assets/thumbnails. */
export default function ThumbnailPicker({ open, selected, onSelect, onClose }: Props) {
  const [pending, setPending] = useState<string | null>(selected);
  const closeRef = useRef<HTMLButtonElement>(null);

  // start from the current choice every time the dialog opens
  useEffect(() => {
    if (open) setPending(selected);
  }, [open, selected]);

  // Escape closes, page behind does not scroll, focus moves into the dialog
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const apply = () => {
    if (pending) onSelect(pending);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="thumb-picker-title"
        className="cg-card flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div>
            <h2 id="thumb-picker-title" className="cg-text text-lg font-bold">
              Choose a thumbnail
            </h2>
            <p className="cg-text-3 mt-0.5 text-sm">
              {THUMBNAILS.length > 0
                ? "Pick the image that best represents your course."
                : "No images found yet."}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cg-focus cg-text-2 rounded-lg p-1.5 hover:text-cyan-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="cg-scroll flex-1 overflow-y-auto p-6">
          {THUMBNAILS.length === 0 ? (
            <div className="cg-text-2 flex flex-col items-center gap-3 py-10 text-center text-sm">
              <ImageOff size={40} className="cg-text-3" />
              <p>
                Add image files to <code className="cg-surface-2 rounded px-1.5 py-0.5">src/assets/thumbnails/</code>{" "}
                and they will appear here.
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Thumbnails" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {THUMBNAILS.map((t) => {
                const active = pending === t.key;
                return (
                  <li key={t.key} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => setPending(t.key)}
                      onDoubleClick={() => {
                        onSelect(t.key);
                        onClose();
                      }}
                      className={
                        "cg-focus group block w-full overflow-hidden rounded-xl border-2 text-left transition " +
                        (active ? "border-cyan-500" : "border-transparent hover:border-slate-600")
                      }
                    >
                      <span className="relative block aspect-video bg-black/20">
                        <img
                          src={t.url}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {active && (
                          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-white shadow">
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </span>
                      <span className="cg-text-2 block truncate px-2.5 py-2 text-xs font-medium">
                        {t.name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 px-6 py-4">
          <PrimaryButton type="button" variant="outline" onClick={onClose}>
            Cancel
          </PrimaryButton>
          <PrimaryButton type="button" onClick={apply} disabled={!pending}>
            Use this thumbnail
          </PrimaryButton>
        </div>
      </div>
    </div>,
    document.body
  );
}