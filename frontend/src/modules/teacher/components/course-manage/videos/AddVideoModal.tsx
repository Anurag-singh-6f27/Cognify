import { useEffect, useState } from "react";
import { PlayCircle, X } from "lucide-react";
import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";

interface AddVideoModalProps {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onSubmit: (youtubeUrl: string) => Promise<void>;
}

export default function AddVideoModal({
  open,
  loading,
  onClose,
  onSubmit,
}: AddVideoModalProps) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setYoutubeUrl("");
      setError("");
    }
  }, [open]);

  if (!open) return null;

  async function handleSubmit() {
    setError("");

    if (!youtubeUrl.trim()) {
      setError("Please enter a YouTube URL.");
      return;
    }

    try {
      await onSubmit(youtubeUrl);

      setYoutubeUrl("");
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to add video.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-red-600/20 p-3">
              <PlayCircle
                size={24}
                className="text-red-500"
              />
            </div>

            <div>

              <h2 className="text-xl font-semibold text-white">
                Add YouTube Video
              </h2>

              <p className="text-sm text-slate-400">
                Cognify will fetch all metadata automatically.
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>

        </div>

        {/* Body */}

        <div className="space-y-5 p-6">

          <div>

            <label className="mb-2 block text-sm font-medium text-slate-300">
              YouTube URL
            </label>

            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="
                w-full
                rounded-xl
                border
                border-slate-700
                bg-slate-950
                px-4
                py-3
                text-white
                placeholder:text-slate-500
                outline-none
                transition
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-500/30
              "
            />

          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
            The following details will be fetched automatically:
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>Video Title</li>
              <li>Thumbnail</li>
              <li>Channel Name</li>
              <li>Description</li>
              <li>Duration</li>
            </ul>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

        </div>

        {/* Footer */}

        <div className="flex justify-end gap-3 border-t border-slate-800 px-6 py-5">

          <PrimaryButton
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </PrimaryButton>

          <PrimaryButton
            loading={loading}
            onClick={handleSubmit}
          >
            Add Video
          </PrimaryButton>

        </div>

      </div>
    </div>
  );
}