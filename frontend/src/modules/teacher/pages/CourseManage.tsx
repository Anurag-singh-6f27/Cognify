import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { getCourseDetails, getCourseVideos } from "../../../shared/services/course.service";
import { addVideo, deleteVideo } from "../services/courseManagement.service";

import {
  CourseHeader,
  CourseTabs,
  OverviewTab,
  StudentsTab,
  AnalyticsTab,
  SettingsTab,
} from "../components/course-manage";
import type { CourseTab } from "../components/course-manage";

import {
  VideosTab,
  AddVideoModal,
  VideoPreviewModal,
} from "../components/course-manage/videos";

import type { CourseVideo } from "../components/course-manage/videos/VideoCard";

interface Course {
  id: number;
  title: string;
  description: string;
  createdAt?: string | number[] | null;
}

export default function CourseManage() {
  const { id } = useParams();

  const [course, setCourse] = useState<Course | null>(null);
  const [videos, setVideos] = useState<CourseVideo[]>([]);

  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<CourseTab>("overview");

  const [showAddVideoModal, setShowAddVideoModal] =
    useState(false);

  const [addingVideo, setAddingVideo] =
    useState(false);

  const [previewVideo, setPreviewVideo] =
    useState<CourseVideo | null>(null);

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

  const handleAddVideo = async (
    youtubeUrl: string
  ) => {
    try {
      setAddingVideo(true);

      await addVideo(Number(id), {
        youtubeUrl,
        orderIndex: videos.length + 1,
      });

      await loadData();
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setAddingVideo(false);
    }
  };

  const handleDeleteVideo = async (
    videoId: number
  ) => {
    if (
      !window.confirm(
        "Delete this video?"
      )
    )
      return;

    try {
      await deleteVideo(videoId);

      await loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handlePreview = (
    video: CourseVideo
  ) => {
    setPreviewVideo(video);
  };

  if (loading) {
    return (
      <div className="p-10 text-white">
        Loading...
      </div>
    );
  }

  if (!course) return null;
    return (
    <div className="space-y-8">
      <CourseHeader
        title={course.title}
        description={course.description}
      />
      <CourseTabs
        activeTab={activeTab}
        onChange={setActiveTab}
      />
      {activeTab === "overview" && (
        <OverviewTab
          courseId={Number(id)}
          course={course}
          totalVideos={videos.length}
          onAddVideo={() =>
            setShowAddVideoModal(true)
          }
          onManageStudents={() =>
            setActiveTab("students")
          }
          onEditCourse={() =>
            setActiveTab("settings")
          }
        />
      )}
      {activeTab === "videos" && (
        <VideosTab
          videos={videos}
          onAddVideo={() =>
            setShowAddVideoModal(true)
          }
          onPreview={handlePreview}
          onDelete={handleDeleteVideo}
        />
      )}
      {activeTab === "students" && (
          <StudentsTab
            courseId={Number(id)}
          />
        )}
      {activeTab === "analytics" && (
        <AnalyticsTab courseId={Number(id)} />
      )}
      {activeTab === "settings" && (
        <SettingsTab
          onEdit={() =>
            alert(
              "Edit Course coming in Step 4."
            )
          }
          onArchive={() =>
            alert(
              "Archive Course coming in Step 4."
            )
          }
          onDelete={() =>
            alert(
              "Delete Course coming in Step 4."
            )
          }
        />
      )}

      <AddVideoModal
        open={showAddVideoModal}
        loading={addingVideo}
        onClose={() =>
          setShowAddVideoModal(false)
        }
        onSubmit={handleAddVideo}
      />

      <VideoPreviewModal
        open={previewVideo !== null}
        video={previewVideo}
        onClose={() =>
          setPreviewVideo(null)
        }
      />

    </div>
  );
}