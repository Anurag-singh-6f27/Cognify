import { Eye, Trash2, PlayCircle } from "lucide-react";
import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";
import { formatDuration } from "../../../../../shared/utils/formatDuration";

export interface CourseVideo {
  id: number;
  title: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  duration: number;
  description: string;
  channelTitle: string;
  orderIndex: number;
}

interface VideoCardProps {
  video: CourseVideo;
  onPreview: (video: CourseVideo) => void;
  onDelete: (id: number) => void;
}

export default function VideoCard({
  video,
  onPreview,
  onDelete,
}: VideoCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition-all hover:border-cyan-500/40">
      <div className="aspect-video overflow-hidden bg-slate-800">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PlayCircle
              size={48}
              className="text-cyan-400"
            />
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h3 className="line-clamp-2 text-lg font-semibold text-white">
            {video.title}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            {video.channelTitle || "Unknown Channel"}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>{formatDuration(video.duration)}</span>

          <span>Lesson {video.orderIndex}</span>
        </div>

        <div className="flex gap-3">
          <PrimaryButton
            fullWidth
            variant="secondary"
            leftIcon={<Eye size={18} />}
            onClick={() => onPreview(video)}
          >
            Preview
          </PrimaryButton>

          <PrimaryButton
            fullWidth
            variant="danger"
            leftIcon={<Trash2 size={18} />}
            onClick={() => onDelete(video.id)}
          >
            Delete
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}