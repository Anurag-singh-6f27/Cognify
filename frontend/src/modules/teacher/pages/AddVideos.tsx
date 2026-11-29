import { useState } from "react";

export default function AddVideos() {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [url, setUrl] = useState("");

  const [videos, setVideos] = useState([
    {
      id: 1,
      title: "Introduction to React Hooks",
      duration: "12:34",
      url: "https://example.com/video1",
    },
    {
      id: 2,
      title: "Understanding useState",
      duration: "15:22",
      url: "https://example.com/video2",
    },
  ]);

  const handleAddVideo = () => {
    if (!title || !duration || !url) return;

    const newVideo = {
      id: Date.now(),
      title,
      duration,
      url,
    };

    setVideos([...videos, newVideo]);

    setTitle("");
    setDuration("");
    setUrl("");
  };

  const handleDelete = (id: number) => {
    setVideos(videos.filter((v) => v.id !== id));
  };

  return (
    <div className="w-full">
      <div className="max-w-4xl mx-auto">
        
        {/* PAGE TITLE */}
        <h1 className="cg-text text-3xl font-bold mb-2">Add Course Videos</h1>
        <p className="text-slate-400 mb-8">
          Upload and organize video content for your course
        </p>

        {/* ADD VIDEO CARD */}
        <div className="cg-card p-5 sm:p-8 mb-8">
          
          {/* HEADER */}
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-indigo-600/20 p-3 rounded-xl text-xl">🎥</div>
            <div>
              <h2 className="cg-text font-semibold text-lg">Add New Video</h2>
              <p className="text-slate-400 text-sm">
                Provide video details and URL
              </p>
            </div>
          </div>

          <div className="border-b border-slate-800 mb-6"></div>

          {/* FORM */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            
            {/* TITLE */}
            <div>
              <label className="text-sm font-medium text-slate-300">
                Video Title
              </label>
              <input
                placeholder="e.g., Introduction to Hooks"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="cg-input w-full mt-1 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* DURATION */}
            <div>
              <label className="text-sm font-medium text-slate-300">
                Duration
              </label>
              <input
                placeholder="e.g., 12:34"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="cg-input w-full mt-1 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* URL */}
          <div className="mb-4">
            <label className="text-sm font-medium text-slate-300">
              Video URL
            </label>
            <input
              placeholder="https://example.com/video"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="cg-input w-full mt-1 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* ADD BUTTON */}
          <button
            onClick={handleAddVideo}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Add Video
          </button>
        </div>

        {/* VIDEO LIST */}
        <div className="cg-card p-5 sm:p-6">
          <h2 className="cg-text font-semibold text-lg mb-4">
            Course Videos ({videos.length})
          </h2>

          <div className="space-y-4">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border border-slate-800 rounded-xl p-4"
              >
                <div className="flex items-center gap-4">
                  
                  {/* INDEX */}
                  <div className="bg-slate-800 text-slate-300 w-10 h-10 shrink-0 flex items-center justify-center rounded-lg">
                    {index + 1}
                  </div>

                  {/* INFO */}
                  <div>
                    <p className="cg-text font-medium">{video.title}</p>
                    <p className="text-sm text-slate-400">{video.url}</p>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-400">
                    {video.duration}
                  </span>

                  <button
                    onClick={() => handleDelete(video.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between mt-6">
            <button className="px-6 py-2 border border-slate-700 text-slate-300 rounded-lg hover:bg-slate-800">
              Save & Exit
            </button>

            <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Continue to Management
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}