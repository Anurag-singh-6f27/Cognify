import { useEffect, useState } from "react";
import { Search, UserPlus, X } from "lucide-react";

import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";

import {
  searchStudents,
  enrollStudent,
  type Student,
} from "../../../services/enrollment.service";

interface EnrollStudentModalProps {
  open: boolean;
  courseId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EnrollStudentModal({
  open,
  courseId,
  onClose,
  onSuccess,
}: EnrollStudentModalProps) {
  const [query, setQuery] = useState("");

  const [students, setStudents] =
    useState<Student[]>([]);

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  const [searching, setSearching] =
    useState(false);

  const [enrolling, setEnrolling] =
    useState(false);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setStudents([]);
      setSelectedStudent(null);
      return;
    }

    handleSearch("");
  }, [open]);

  const handleSearch = async (
    value: string
  ) => {
    try {
      setSearching(true);

      const data =
        await searchStudents(value);

      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const handleEnroll = async () => {
    if (!selectedStudent) return;

    try {
      setEnrolling(true);

      await enrollStudent(
        courseId,
        selectedStudent.id
      );

      onSuccess();

      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setEnrolling(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">

      <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-6">

        <div className="mb-6 flex items-center justify-between">

          <h2 className="text-2xl font-semibold text-white">
            Enroll Student
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <X />
          </button>

        </div>

        <div className="relative mb-5">

          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            placeholder="Search student..."
            className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-10 pr-4 text-white outline-none"
          />

        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto">

          {searching && (
            <p className="text-center text-slate-400">
              Searching...
            </p>
          )}

          {!searching &&
            students.map((student) => (

              <button
                key={student.id}
                onClick={() =>
                  setSelectedStudent(student)
                }
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedStudent?.id === student.id
                    ? "border-indigo-500 bg-indigo-500/10"
                    : "border-slate-700 hover:border-slate-500"
                }`}
              >
                <div className="font-medium text-white">
                  {student.name}
                </div>

                <div className="text-sm text-slate-400">
                  {student.email}
                </div>

              </button>

            ))}

          {!searching &&
            students.length === 0 && (
              <p className="py-10 text-center text-slate-400">
                No students found.
              </p>
            )}

        </div>

        <div className="mt-6 flex justify-end gap-3">

          <PrimaryButton
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </PrimaryButton>

          <PrimaryButton
            loading={enrolling}
            disabled={!selectedStudent}
            leftIcon={<UserPlus size={18} />}
            onClick={handleEnroll}
          >
            Enroll Student
          </PrimaryButton>

        </div>

      </div>

    </div>
  );
}