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
    <div className="bg-gray-50 min-h-screen w-full p-10">
      <div className="max-w-4xl mx-auto">
        
        {/* PAGE TITLE */}
        <h1 className="text-3xl font-bold mb-2">Add Course Videos</h1>
        <p className="text-gray-500 mb-8">
          Upload and organize video content for your course
        </p>

        {/* ADD VIDEO CARD */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
          
          {/* HEADER */}
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-indigo-100 p-3 rounded-xl text-xl">🎥</div>
            <div>
              <h2 className="font-semibold text-lg">Add New Video</h2>
              <p className="text-gray-500 text-sm">
                Provide video details and URL
              </p>
            </div>
          </div>

          <div className="border-b mb-6"></div>

          {/* FORM */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            
            {/* TITLE */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Video Title
              </label>
              <input
                placeholder="e.g., Introduction to Hooks"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* DURATION */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Duration
              </label>
              <input
                placeholder="e.g., 12:34"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* URL */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700">
              Video URL
            </label>
            <input
              placeholder="https://example.com/video"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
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
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="font-semibold text-lg mb-4">
            Course Videos ({videos.length})
          </h2>

          <div className="space-y-4">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className="flex items-center justify-between border rounded-xl p-4"
              >
                <div className="flex items-center gap-4">
                  
                  {/* INDEX */}
                  <div className="bg-gray-100 w-10 h-10 flex items-center justify-center rounded-lg">
                    {index + 1}
                  </div>

                  {/* INFO */}
                  <div>
                    <p className="font-medium">{video.title}</p>
                    <p className="text-sm text-gray-500">{video.url}</p>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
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
          <div className="flex justify-between mt-6">
            <button className="px-6 py-2 border rounded-lg hover:bg-gray-100">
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