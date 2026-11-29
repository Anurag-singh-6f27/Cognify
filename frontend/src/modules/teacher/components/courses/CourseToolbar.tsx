import { ArrowDownUp } from "lucide-react";

import SearchBar from "../../../../shared/components/ui/SearchBar";

export type CourseSort = "newest" | "oldest" | "title" | "videos";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  sort: CourseSort;
  setSort: (value: CourseSort) => void;
}

/** Search + sort row (Udemy-style). Course creation lives in the top navbar only. */
export default function CourseToolbar({ search, setSearch, sort, setSort }: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search your courses"
      />

      <label className="relative flex items-center sm:ml-auto">
        <ArrowDownUp
          size={16}
          className="cg-text-3 pointer-events-none absolute left-4"
        />
        <span className="sr-only">Sort courses</span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as CourseSort)}
          className="cg-input cursor-pointer appearance-none py-3 pl-10 pr-8 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A–Z</option>
          <option value="videos">Most videos</option>
        </select>
      </label>
    </div>
  );
}
