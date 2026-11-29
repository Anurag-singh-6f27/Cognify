import { ClipboardList } from "lucide-react";

import EmptyState from "../../../shared/components/ui/EmptyState";
import PageHeader from "../../../shared/components/ui/PageHeader";

export default function Assignments() {
  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Everything your teachers have asked you to hand in."
      />

      <EmptyState
        icon={<ClipboardList size={56} />}
        title="No Assignments Yet"
        description="Upcoming assignments will appear here."
      />
    </div>
  );
}
