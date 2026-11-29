import type { CourseVideo } from "./VideoCard";

interface Props {
  open: boolean;
  video: CourseVideo | null;
  onClose: () => void;
}

function getEmbedUrl(url: string) {
  console.log("Original URL:", url);

  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/
  );

  if (!match) {
    console.error("Could not extract video id");
    return "";
  }

  const embed = `https://www.youtube.com/embed/${match[1]}`;

  console.log("Embed URL:", embed);

  return embed;
}

export default function VideoPreviewModal({
  open,
  video,
  onClose,
}: Props) {
  if (!open || !video) return null;

  const embedUrl = getEmbedUrl(video.youtubeUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">
            {video.title}
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="aspect-video overflow-hidden rounded-xl">
          <iframe
            className="h-full w-full"
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}