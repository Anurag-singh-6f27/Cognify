import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getCourseDetails,
  getCourseVideos,
  addVideo,
  deleteVideo,
} from "../../services/authService";

export default function CourseManage() {
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState("overview");

  const [course, setCourse] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [videoTitle, setVideoTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [showAddVideoModal, setShowAddVideoModal] =
  useState(false);
  const [previewVideo, setPreviewVideo] =
  useState<any>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [courseData, videoData] = await Promise.all([
        getCourseDetails(Number(id)),
        getCourseVideos(Number(id)),
      ]);

      setCourse(courseData);
      setVideos(videoData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideo = async () => {
    if (!videoTitle || !youtubeUrl) return;

    try {
      await addVideo(Number(id), {
        title: videoTitle,
        youtubeUrl,
        orderIndex: videos.length + 1,
      });

      setVideoTitle("");
      setYoutubeUrl("");

      setShowAddVideoModal(false);


      loadData();
      alert("Video added successfully")
    } catch (error) {
      console.error(error);
      alert("Failed to add video");
    }
  };

  const handleDeleteVideo = async (videoId: number) => {
    try {
      await deleteVideo(videoId);
      loadData();
      alert("Video deleted successfully");
    } catch (error:any) {
      console.error(error);
      alert("Failed to delete video");
    }
  };
  const getYoutubeVideoId = (url: string) => {
  const regExp =
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/;

  const match = url.match(regExp);

  return match ? match[1] : "";
};

  if (loading) {
    return (
      <div className="p-6">
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {course?.title}
        </h1>

        <p className="text-gray-500 mt-2">
          {course?.description}
        </p>
      </div>

      {/* TABS */}
      <div className="flex gap-3 border-b pb-3 mb-6">
        {[
          "overview",
          "videos",
          "students",
          "analytics",
          "settings",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg capitalize ${
              activeTab === tab
                ? "bg-indigo-600 text-white"
                : "bg-gray-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border rounded-xl p-5">
            <h3 className="text-gray-500">
              Total Videos
            </h3>

            <p className="text-3xl font-bold mt-2">
              {videos.length}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <h3 className="text-gray-500">
              Students
            </h3>

            <p className="text-3xl font-bold mt-2">
              Coming Soon
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <h3 className="text-gray-500">
              Avg Completion
            </h3>

            <p className="text-3xl font-bold mt-2">
              Coming Soon
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <h3 className="text-gray-500">
              Watch Time
            </h3>

            <p className="text-3xl font-bold mt-2">
              Coming Soon
            </p>
          </div>
        </div>
      )}

          {/* VIDEOS */}
    {activeTab === "videos" && (
      <div>
        {/* VIDEO LIST CARD */}
        <div className="bg-white border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              Course Videos ({videos.length})
            </h2>

            <button
              onClick={() => setShowAddVideoModal(true)}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              + Add Video
            </button>
          </div>

          {videos.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                No videos added yet
              </p>

              <button
                onClick={() => setShowAddVideoModal(true)}
                className="mt-4 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
              >
                Add First Video
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {videos.map((video, index) => (
               <div
                    key={video.id}
                    className="border rounded-xl p-4 hover:border-indigo-300 transition"
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">

                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-40 h-24 rounded-lg object-cover bg-gray-100"
                        />

                        <div>
                          <h3 className="font-semibold text-lg">
                            {index + 1}. {video.title}
                          </h3>

                          <p className="text-sm text-gray-500">
                            Video #{index + 1}
                          </p>
                        </div>

                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setPreviewVideo(video)}
                          className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                        >
                          Preview
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteVideo(video.id)
                          }
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
              ))}
            </div>
          )}
        </div>

        {/* ADD VIDEO MODAL */}
        {showAddVideoModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
              <h2 className="text-2xl font-semibold mb-6">
                Add New Video
              </h2>

              <div className="space-y-4">
                <input
                  placeholder="Video Title"
                  value={videoTitle}
                  onChange={(e) =>
                    setVideoTitle(e.target.value)
                  }
                  className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />

                <input
                  placeholder="YouTube URL"
                  value={youtubeUrl}
                  onChange={(e) =>
                    setYoutubeUrl(e.target.value)
                  }
                  className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() =>
                    setShowAddVideoModal(false)
                  }
                  className="px-5 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleAddVideo}
                  className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
                >
                  Add Video
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )}

      {/* STUDENTS */}
      {activeTab === "students" && (
        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold">
            Student Management
          </h2>

          <p className="text-gray-500 mt-3">
            Enrollment system coming soon.
          </p>
        </div>
      )}

      {/* ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold">
            Course Analytics
          </h2>

          <p className="text-gray-500 mt-3">
            Analytics dashboard coming soon.
          </p>
        </div>
      )}

      {previewVideo && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl p-6 w-[900px] max-w-[95vw]">

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">
          {previewVideo.title}
        </h2>

        <button
          onClick={() => setPreviewVideo(null)}
          className="text-gray-500 text-xl"
        >
          ✕
        </button>
      </div>

      <iframe
        className="w-full aspect-video rounded-xl"
        src={`https://www.youtube.com/embed/${getYoutubeVideoId(
          previewVideo.youtubeUrl
        )}`}
        title={previewVideo.title}
        allowFullScreen
      />

    </div>
  </div>
)}

      {/* SETTINGS */}
      {activeTab === "settings" && (
        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold">
            Course Settings
          </h2>

          <p className="text-gray-500 mt-3">
            Edit course and advanced settings
            coming soon.
          </p>
        </div>
      )}
    </div>
  );
}