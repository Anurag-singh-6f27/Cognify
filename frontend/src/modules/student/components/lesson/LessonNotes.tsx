import { useEffect, useState } from "react";
import { Check } from "lucide-react";

// Notes live in this browser only (there is no notes API yet).
const read = (key: string): string => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable - ignore */
  }
};

interface Props {
  courseId: number;
  videoId: number;
  title: string;
}

export default function LessonNotes({ courseId, videoId, title }: Props) {
  const storageKey = `cognify:note:${courseId}:${videoId}`;
  const [note, setNote] = useState(() => read(storageKey));
  const [saved, setSaved] = useState(false);

  // brief "Saved" confirmation after the learner stops typing
  useEffect(() => {
    if (!saved) return;
    const t = window.setTimeout(() => setSaved(false), 1500);
    return () => window.clearTimeout(t);
  }, [saved, note]);

  const onChange = (value: string) => {
    setNote(value);
    write(storageKey, value);
    setSaved(true);
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor="lesson-note" className="cg-text text-lg font-bold">
            My notes
          </label>
          <p className="cg-text-3 mt-1 text-sm">Notes for “{title}” — saved on this device.</p>
        </div>

        <span
          aria-live="polite"
          className={
            "mt-1 flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-500 transition-opacity " +
            (saved ? "opacity-100" : "opacity-0")
          }
        >
          <Check size={14} /> Saved
        </span>
      </div>

      <textarea
        id="lesson-note"
        value={note}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        placeholder="Write down what you want to remember…"
        className="cg-surface-2 cg-text cg-focus mt-4 w-full resize-y rounded-xl p-4 text-sm outline-none"
      />

      <p className="cg-text-3 mt-2 text-right text-xs">{note.length} characters</p>
    </div>
  );
}