import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";

import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";
import LoadingSkeleton from "../../../../../shared/components/ui/LoadingSkeleton";

import StudentList from "./StudentList";
import EnrollStudentModal from "./EnrollStudentModal";

import {
  getEnrolledStudents,
  removeStudent,
  type Student,
} from "../../../services/enrollment.service";

interface StudentsTabProps {
  courseId: number;
}

export default function StudentsTab({
  courseId,
}: StudentsTabProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEnrollModal, setShowEnrollModal] =
    useState(false);

  useEffect(() => {
    loadStudents();
  }, [courseId]);

  const loadStudents = async () => {
    try {
      setLoading(true);

      const data =
        await getEnrolledStudents(courseId);

      setStudents(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (
    student: Student
  ) => {
    if (
      !window.confirm(
        `Remove ${student.name} from this course?`
      )
    )
      return;

    try {
      await removeStudent(
        courseId,
        student.id
      );

      await loadStudents();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  return (
    <>
      <div className="mb-6 flex justify-end">
        <PrimaryButton
          leftIcon={<UserPlus size={18} />}
          onClick={() =>
            setShowEnrollModal(true)
          }
        >
          Enroll Student
        </PrimaryButton>
      </div>

      <StudentList
        students={students}
        courseId={courseId}
        onRemove={handleRemove}
      />

      <EnrollStudentModal
        open={showEnrollModal}
        courseId={courseId}
        onClose={() =>
          setShowEnrollModal(false)
        }
        onSuccess={loadStudents}
      />
    </>
  );
}