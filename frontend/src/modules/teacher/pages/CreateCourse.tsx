import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  DollarSign,
  FileText,
  Globe,
  ImagePlus,
  Link2,
  Lock,
  Settings2,
  type LucideIcon,
} from "lucide-react";

import { createCourse } from "../services/courseManagement.service";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import ThumbnailPicker from "../../../shared/components/ThumbnailPicker";
import { getThumbnailUrl, saveCourseThumbnail } from "../../../shared/utils/courseThumbnails";

/* ------------------------------------------------------------------ */
/* UI-only options. These are NOT sent to the backend yet - only      */
/* title and description are. (The thumbnail is saved in the browser.) */
/* ------------------------------------------------------------------ */

type Visibility = "public" | "private" | "unlisted";
type Pricing = "free" | "paid";

const VISIBILITY_OPTIONS: {
  value: Visibility;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "public",
    label: "Public",
    description: "Anyone can find and enroll.",
    icon: Globe,
  },
  {
    value: "private",
    label: "Private",
    description: "Only students you enroll can see it.",
    icon: Lock,
  },
  {
    value: "unlisted",
    label: "Unlisted",
    description: "Hidden from search; open with the link.",
    icon: Link2,
  },
];

const CATEGORIES = [
  "Development",
  "Business",
  "Design",
  "Data Science",
  "Marketing",
  "Personal Development",
  "Music",
  "Other",
];

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];
const LANGUAGES = ["English", "Hindi", "Spanish", "French", "German", "Other"];

const labelClass = "cg-text-2 mb-2 block text-sm font-medium";
const inputClass = "cg-input w-full px-4 py-3";

function Section({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="cg-card rounded-3xl">
      <div className="flex items-center gap-4 border-b border-slate-800 px-6 py-5 sm:px-8">
        <div className="rounded-xl bg-indigo-600/20 p-3">
          <Icon className="text-indigo-400" size={22} />
        </div>
        <div>
          <h2 className="cg-text text-lg font-semibold">{title}</h2>
          <p className="cg-text-2 text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-6 p-6 sm:p-8">{children}</div>
    </section>
  );
}

export default function CreateCourse() {
  const navigate = useNavigate();

  // Sent to the backend
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // UI only (no functionality yet)
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [pricing, setPricing] = useState<Pricing>("free");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState(LEVELS[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [tags, setTags] = useState("");

  // Thumbnail: file name from src/assets/thumbnails (kept in this browser, see courseThumbnails.ts)
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const thumbnailUrl = getThumbnailUrl(thumbnail);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!title.trim()) {
      setError("Course title is required.");
      return;
    }

    try {
      setLoading(true);

      const course = await createCourse({
        title,
        description,
      });

      saveCourseThumbnail(course.id, thumbnail);

      navigate(`/teacher/course/${course.id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create course.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 shadow-lg sm:h-16 sm:w-16">
              <BookOpen size={32} className="text-white" />
            </div>

            <div>
              <h1 className="cg-text text-3xl font-bold tracking-tight sm:text-4xl">
                Create New Course
              </h1>

              <p className="cg-text-2 mt-2">
                Create your course, then start adding videos and enrolling students.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400"
          >
            {error}
          </div>
        )}

        {/* 1. Basics */}
        <Section
          icon={FileText}
          title="Course Information"
          subtitle="Fill in the basic details before adding learning content."
        >
          <div>
            <label htmlFor="course-title" className={labelClass}>
              Course Title
            </label>
            <input
              id="course-title"
              type="text"
              placeholder="e.g. Complete React Masterclass"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="course-description" className={labelClass}>
              Course Description
            </label>
            <textarea
              id="course-description"
              rows={6}
              placeholder="Describe what students will learn in this course..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Thumbnail: picked from the images in src/assets/thumbnails */}
          <div>
            <span className={labelClass}>Course Thumbnail</span>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                aria-label={thumbnail ? "Change thumbnail" : "Choose a thumbnail"}
                className="cg-surface-2 cg-border cg-focus flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border-dashed sm:w-60"
              >
                {thumbnailUrl ? (
                  <img src={thumbnailUrl} alt="Selected thumbnail" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus size={32} className="cg-text-3" />
                )}
              </button>

              <div className="space-y-3">
                <p className="cg-text-2 text-sm">
                  Pick a thumbnail from the library. A good thumbnail helps students
                  recognise your course.
                </p>
                <div className="flex flex-wrap gap-3">
                  <PrimaryButton
                    type="button"
                    variant="outline"
                    leftIcon={<ImagePlus size={18} />}
                    onClick={() => setPickerOpen(true)}
                  >
                    {thumbnail ? "Change thumbnail" : "Add thumbnail"}
                  </PrimaryButton>
                  {thumbnail && (
                    <PrimaryButton type="button" variant="outline" onClick={() => setThumbnail(null)}>
                      Remove
                    </PrimaryButton>
                  )}
                </div>
              </div>
            </div>
          </div>

          <ThumbnailPicker
            open={pickerOpen}
            selected={thumbnail}
            onSelect={setThumbnail}
            onClose={() => setPickerOpen(false)}
          />
        </Section>

        {/* 2. Visibility */}
        <Section
          icon={Globe}
          title="Visibility"
          subtitle="Choose who can see and enroll in this course."
        >
          <div
            role="radiogroup"
            aria-label="Course visibility"
            className="grid gap-3 sm:grid-cols-3"
          >
            {VISIBILITY_OPTIONS.map(({ value, label, description: text, icon: Icon }) => {
              const active = visibility === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setVisibility(value)}
                  className={`cg-focus rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-cyan-500 bg-cyan-500/10"
                      : "cg-border cg-surface-2 hover:border-slate-600"
                  }`}
                >
                  <Icon size={20} className={active ? "text-cyan-500" : "cg-text-3"} />
                  <span className="cg-text mt-3 block font-semibold">{label}</span>
                  <span className="cg-text-2 mt-1 block text-sm">{text}</span>
                </button>
              );
            })}
          </div>
        </Section>

        {/* 3. Details */}
        <Section
          icon={Settings2}
          title="Course Details"
          subtitle="Help students find the right course."
        >
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <label htmlFor="course-category" className={labelClass}>
                Category
              </label>
              <select
                id="course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course-level" className={labelClass}>
                Level
              </label>
              <select
                id="course-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={inputClass}
              >
                {LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course-language" className={labelClass}>
                Language
              </label>
              <select
                id="course-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={inputClass}
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="course-tags" className={labelClass}>
              Tags
            </label>
            <input
              id="course-tags"
              type="text"
              placeholder="e.g. react, javascript, frontend (comma separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={inputClass}
            />
          </div>
        </Section>

        {/* 4. Pricing */}
        <Section
          icon={DollarSign}
          title="Pricing"
          subtitle="Offer the course for free or set a price."
        >
          <div className="flex flex-wrap items-center gap-4">
            <div
              role="radiogroup"
              aria-label="Pricing"
              className="cg-surface-2 cg-border inline-flex rounded-xl p-1"
            >
              {(["free", "paid"] as Pricing[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={pricing === p}
                  onClick={() => setPricing(p)}
                  className={`cg-focus rounded-lg px-5 py-2 text-sm font-semibold capitalize transition ${
                    pricing === p ? "cg-gradient cg-on-accent" : "cg-text-2"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {pricing === "paid" && (
              <input
                type="number"
                min={0}
                inputMode="decimal"
                placeholder="Price"
                aria-label="Course price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`${inputClass} w-40`}
              />
            )}
          </div>
        </Section>

        {/* Footer */}
        <div className="flex items-center justify-between pb-6">
          <PrimaryButton
            variant="outline"
            leftIcon={<ArrowLeft size={18} />}
            onClick={() => navigate("/teacher/courses")}
            disabled={loading}
          >
            Cancel
          </PrimaryButton>

          <PrimaryButton loading={loading} onClick={handleSubmit}>
            Create Course
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}