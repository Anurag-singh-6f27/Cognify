import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { PlayCircle } from "lucide-react";
import { getCourseVideos } from "../services/authService";

type Video = {
  id: number;
  title: string;
  duration: number;
  youtubeUrl: string;
};

const getYoutubeId = (url: string) => {
  if (!url) return "";

  const regex =
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/))([^?&]+)/;

  const match = url.match(regex);
  return match ? match[1] : "";
};

export default function CourseDetail() {
  const { id } = useParams();

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const data = await getCourseVideos(Number(id));

        setVideos(data);

        // Auto-select first lesson
        if (data.length > 0) {
          setSelectedVideo(data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch videos", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [id]);

  const totalDuration = videos.reduce(
    (sum, video) => sum + video.duration,
    0
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold text-white mb-2">
          Course Learning
        </h1>

        <p className="text-slate-400">
          {videos.length} lessons • {Math.floor(totalDuration / 60)} min total
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-[500px]">
          <div className="text-slate-400 text-lg">
            Loading course...
          </div>
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-12 text-center">
          <div className="text-6xl mb-4">📭</div>

          <h2 className="text-2xl font-semibold text-white mb-2">
            No Videos Available
          </h2>

          <p className="text-slate-400">
            This course doesn't have any lessons yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Video Player Section */}
          <div className="xl:col-span-3">
            <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden">
              {selectedVideo ? (
                <>
                  <iframe
                    width="100%"
                    height="600"
                    src={`https://www.youtube.com/embed/${getYoutubeId(
                      selectedVideo.youtubeUrl
                    )}`}
                    title={selectedVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />

                  <div className="p-6">
                    <h2 className="text-3xl font-bold text-white mb-2">
                      {selectedVideo.title}
                    </h2>

                    <p className="text-slate-400">
                      Duration: {selectedVideo.duration} seconds
                    </p>
                  </div>
                </>
              ) : (
                <div className="h-[600px] flex items-center justify-center">
                  <div className="text-center">
                    <PlayCircle
                      size={80}
                      className="mx-auto text-slate-500 mb-4"
                    />
                    <p className="text-slate-400 text-lg">
                      Select a lesson to start learning
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lesson Sidebar */}
          <div className="bg-slate-800 border border-slate-700 rounded-3xl p-5 h-fit">
            <h2 className="text-2xl font-bold text-white mb-5">
              Lessons
            </h2>

            <div className="space-y-3">
              {videos.map((video, index) => (
                <button
                  key={video.id}
                  onClick={() => setSelectedVideo(video)}
                  className={`w-full text-left p-4 rounded-2xl transition-all duration-300 ${
                    selectedVideo?.id === video.id
                      ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                      : "bg-slate-700 text-slate-200 hover:bg-slate-600"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <PlayCircle size={18} />
                    </div>

                    <div>
                      <p className="font-semibold">
                        {index + 1}. {video.title}
                      </p>

                      <p
                        className={`text-sm mt-1 ${
                          selectedVideo?.id === video.id
                            ? "text-slate-100"
                            : "text-slate-400"
                        }`}
                      >
                        {video.duration}s
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}