import {
  Archive,
  Pencil,
  Trash2,
} from "lucide-react";

import SectionCard from "../../../../../shared/components/ui/SectionCard";
import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";

interface SettingsTabProps {
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

export default function SettingsTab({
  onEdit,
  onArchive,
  onDelete,
}: SettingsTabProps) {
  return (
    <div className="space-y-6">

      <SectionCard title="Course Settings">

        <div className="space-y-4">

          <PrimaryButton
            fullWidth
            variant="secondary"
            leftIcon={<Pencil size={18} />}
            onClick={onEdit}
          >
            Edit Course
          </PrimaryButton>

          <PrimaryButton
            fullWidth
            variant="outline"
            leftIcon={<Archive size={18} />}
            onClick={onArchive}
          >
            Archive Course
          </PrimaryButton>

          <PrimaryButton
            fullWidth
            variant="danger"
            leftIcon={<Trash2 size={18} />}
            onClick={onDelete}
          >
            Delete Course
          </PrimaryButton>

        </div>

      </SectionCard>

    </div>
  );
}