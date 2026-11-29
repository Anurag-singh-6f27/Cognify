import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Film,
  PlayCircle,
  VideoOff,
} from "lucide-react";

import { getCourseVideos } from "../../../shared/services/course.service";

import EmptyState from "../../../shared/components/ui/EmptyState";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";
import { formatDuration } from "../../../shared/utils/formatDuration";

import LessonStatusIcon from "../components/LessonStatusIcon";
import WatchedBar from "../components/WatchedBar";
import YouTubePlayer from "../components/YouTubePlayer";
import LessonTabs from "../components/lesson/LessonTabs";
import { useCourseVideoProgress } from "../hooks/useCourseVideoProgress";

import type { CourseVideo } from "../types";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const getYoutubeId = (url: string) => {
  if (!url) return "";

  const regex =
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/))([^?&]+)/;

  const match = url.match(regex);
  return match ? match[1] : "";
};

/** 4500 -> "1h 15m", 600 -> "10m" */
const formatTotal = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(m, seconds > 0 ? 1 : 0)}m`;
};

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<CourseVideo | null>(null);

  // true once the learner picks a lesson themselves -> then autoplay it
  const [autoplay, setAutoplay] = useState(false);

  // server-side progress: one snapshot per lesson, kept fresh by the tracked player
  const { snapshots, loading: progressLoading, applySnapshot } = useCourseVideoProgress(
    Number(id)
  );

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

  const totalDuration = useMemo(
    () => videos.reduce((sum, video) => sum + video.duration, 0),
    [videos]
  );

  const selectedIndex = selectedVideo
    ? videos.findIndex((v) => v.id === selectedVideo.id)
    : -1;
  const previous = selectedIndex > 0 ? videos[selectedIndex - 1] : null;
  const next =
    selectedIndex >= 0 && selectedIndex < videos.length - 1
      ? videos[selectedIndex + 1]
      : null;

  const youtubeId = selectedVideo ? getYoutubeId(selectedVideo.youtubeUrl) : "";

  const selectedSnapshot = selectedVideo ? snapshots[selectedVideo.id] : undefined;
  const isCompleted = Boolean(selectedSnapshot?.completed);

  const completedCount = videos.filter((v) => snapshots[v.id]?.completed).length;
  // average over ALL lessons: a completed lesson counts as 100%, a lesson not started as 0.
  // (same rule as the My Courses cards, so the numbers match everywhere)
  const percent = videos.length
    ? Math.round(
        videos.reduce((sum, v) => {
          const snapshot = snapshots[v.id];
          if (!snapshot) return sum;
          return sum + (snapshot.completed ? 100 : snapshot.completionPercentage);
        }, 0) / videos.length
      )
    : 0;

  /** Where to start a lesson: its saved position, or the beginning if finished / nearly done. */
  const startFor = (video: CourseVideo) => {
    const snapshot = snapshots[video.id];
    if (!snapshot || snapshot.completed) return 0;
    const position = snapshot.lastPositionSeconds;
    if (position < 5) return 0;
    if (video.duration > 0 && position >= video.duration - 5) return 0;
    return position;
  };

  const selectLesson = (video: CourseVideo) => {
    setAutoplay(true);
    setSelectedVideo(video);
  };

  return (
    <div>
      {/* Top bar: back link + overall progress */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => navigate("/courses")}
          className="cg-text-2 cg-focus inline-flex items-center gap-2 rounded-lg text-sm font-medium transition-colors hover:text-cyan-500"
        >
          <ArrowLeft size={16} />
          Back to My Courses
        </button>

        {!loading && videos.length > 0 && (
          <div className="flex items-center gap-3 sm:w-72">
            <div className="cg-surface-2 h-2 flex-1 overflow-hidden rounded-full">
              <div
                className="cg-gradient h-full rounded-full transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="cg-text-2 whitespace-nowrap text-xs font-semibold">
              {completedCount}/{videos.length} · {percent}%
            </span>
          </div>
        )}
      </div>

      {loading || progressLoading ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <SkeletonBlock className="aspect-video w-full" />
          <SkeletonBlock className="h-80" />
        </div>
      ) : videos.length === 0 ? (
        <EmptyState
          icon={<Film size={52} />}
          title="No Videos Available"
          description="This course doesn't have any lessons yet."
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
          {/* ---------------- Player + tabs ---------------- */}
          <div className="min-w-0">
            {selectedVideo ? (
              <>
                <div className="overflow-hidden rounded-2xl bg-black shadow-xl shadow-black/30">
                  <div className="aspect-video w-full">
                    {youtubeId ? (
                      <YouTubePlayer
                        key={selectedVideo.id}
                        videoId={selectedVideo.id}
                        youtubeId={youtubeId}
                        title={selectedVideo.title}
                        startSeconds={startFor(selectedVideo)}
                        autoplay={autoplay}
                        onSnapshot={applySnapshot}
                      />
                    ) : (
                      <div className="cg-on-accent flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                        <VideoOff size={44} className="opacity-70" />
                        <p className="opacity-80">
                          This lesson's video link isn't valid.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <WatchedBar
                  segments={selectedSnapshot?.watchedSegments ?? []}
                  duration={selectedVideo.duration}
                />

                {/* Title + actions */}
                <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                      Lesson {selectedIndex + 1} of {videos.length}
                    </p>
                    <h1 className="cg-text mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                      {selectedVideo.title}
                    </h1>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-3">
                    <PrimaryButton
                      variant="outline"
                      leftIcon={<ArrowLeft size={18} />}
                      disabled={!previous}
                      onClick={() => previous && selectLesson(previous)}
                    >
                      Previous
                    </PrimaryButton>

                    {next ? (
                      <PrimaryButton
                        variant={isCompleted ? undefined : "outline"}
                        rightIcon={<ArrowRight size={18} />}
                        onClick={() => selectLesson(next)}
                      >
                        Next lesson
                      </PrimaryButton>
                    ) : (
                      isCompleted && (
                        <PrimaryButton leftIcon={<Check size={18} />} disabled>
                          Completed
                        </PrimaryButton>
                      )
                    )}
                  </div>
                </div>

                {/* Description | Video stats | Notes */}
                <LessonTabs
                  courseId={Number(id)}
                  video={selectedVideo}
                  snapshot={selectedSnapshot}
                  isCompleted={isCompleted}
                  lessonCount={videos.length}
                  completedCount={completedCount}
                  totalDuration={totalDuration}
                  coursePercent={percent}
                />
              </>
            ) : (
              <div className="cg-card flex aspect-video items-center justify-center">
                <div className="text-center">
                  <PlayCircle size={80} className="cg-text-3 mx-auto mb-4" />
                  <p className="cg-text-2 text-lg">
                    Select a lesson to start learning
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* ---------------- Course content sidebar ---------------- */}
          <aside className="cg-card overflow-hidden xl:sticky xl:top-24">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="cg-text text-lg font-bold">Course content</h2>
              <p className="cg-text-3 mt-0.5 text-sm">
                {completedCount}/{videos.length} completed ·{" "}
                {formatTotal(totalDuration)}
              </p>
            </div>

            <ul className="cg-scroll max-h-[28rem] overflow-y-auto xl:max-h-[calc(100vh-14rem)]">
              {videos.map((video, index) => {
                const active = video.id === selectedVideo?.id;
                const snapshot = snapshots[video.id];

                return (
                  <li
                    key={video.id}
                    className={clsx(
                      "flex items-start gap-3 border-l-4 px-4 py-3.5 transition-colors",
                      active
                        ? "cg-surface-2 border-cyan-500"
                        : "cg-hover-surface border-transparent"
                    )}
                  >
                    <span className="mt-0.5">
                      <LessonStatusIcon
                        status={snapshot?.status}
                        percent={snapshot?.completionPercentage}
                      />
                    </span>

                    <button
                      type="button"
                      onClick={() => selectLesson(video)}
                      aria-current={active ? "true" : undefined}
                      className="cg-focus min-w-0 flex-1 rounded text-left"
                    >
                      <span
                        className={clsx(
                          "block text-sm",
                          active ? "cg-text font-bold" : "cg-text font-medium"
                        )}
                      >
                        {index + 1}. {video.title}
                      </span>
                      <span className="cg-text-3 mt-1 flex items-center gap-1.5 text-xs">
                        <PlayCircle size={13} />
                        {formatDuration(video.duration)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}