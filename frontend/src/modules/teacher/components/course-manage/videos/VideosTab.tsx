import { Plus, PlayCircle } from "lucide-react";

import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";
import EmptyState from "../../../../../shared/components/ui/EmptyState";

import VideoCard, {
  type CourseVideo,
} from "./VideoCard";

interface VideosTabProps {
  videos: CourseVideo[];

  onAddVideo: () => void;

  onPreview: (video: CourseVideo) => void;

  onDelete: (id: number) => void;
}

export default function VideosTab({
  videos,
  onAddVideo,
  onPreview,
  onDelete,
}: VideosTabProps) {
  return (
    <div className="space-y-8">

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-2xl font-semibold text-white">
            Course Videos
          </h2>

          <p className="mt-1 text-slate-400">
            Manage all videos in this course.
          </p>

        </div>

        <PrimaryButton
          leftIcon={<Plus size={18} />}
          onClick={onAddVideo}
        >
          Add Video
        </PrimaryButton>

      </div>

      {videos.length === 0 ? (
        <EmptyState
          icon={<PlayCircle size={48} />}
          title="No Videos Yet"
          description="Start building your course by adding your first YouTube lesson."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

          {videos
            .sort(
              (a, b) =>
                a.orderIndex - b.orderIndex
            )
            .map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onPreview={onPreview}
                onDelete={onDelete}
              />
            ))}

        </div>
      )}
    </div>
  );
}