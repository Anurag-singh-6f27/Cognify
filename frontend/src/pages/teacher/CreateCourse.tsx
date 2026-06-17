import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCourse } from "../../services/authService";

export default function CreateCourse() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");

    if (!title.trim()) {
      setError("Course title is required");
      return;
    }

    try {
      setLoading(true);

      const course = await createCourse({
        title,
        description,
      });

      navigate(`/teacher/course/${course.id}/videos`);
    } catch (err) {
      console.error(err);
      setError("Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full p-10">
      <div className="max-w-3xl mx-auto">
        {/* PAGE TITLE */}
        <h1 className="text-3xl font-bold mb-2">
          Create New Course
        </h1>

        <p className="text-gray-500 mb-8">
          Set up your course details and start adding content
        </p>

        {/* CARD */}
        <div className="bg-white rounded-2xl shadow-md p-8">
          {/* HEADER */}
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-indigo-100 p-3 rounded-xl text-xl">
              📘
            </div>

            <div>
              <h2 className="font-semibold text-lg">
                Course Information
              </h2>

              <p className="text-gray-500 text-sm">
                Provide basic details about your course
              </p>
            </div>
          </div>

          <div className="border-b mb-6"></div>

          {/* ERROR */}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* FORM */}
          <div className="space-y-5">
            {/* TITLE */}
            <div>
              <label className="text-sm font-medium">
                Course Title
              </label>

              <input
                type="text"
                placeholder="e.g., React Masterclass 2024"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full mt-2 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="text-sm font-medium">
                Course Description
              </label>

              <textarea
                rows={4}
                placeholder="Describe what students will learn in this course..."
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                className="w-full mt-2 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* BUTTONS */}
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={() => navigate("/teacher/dashboard")}
                disabled={loading}
                className="px-6 py-2 border rounded-lg hover:bg-gray-100 transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}