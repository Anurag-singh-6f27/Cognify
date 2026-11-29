import type { CourseRosterEntry } from "../services/analytics.service";

/**
 * One CSV cell. Quotes are doubled, and a leading = + - @ (or tab / CR) gets a leading
 * apostrophe so a spreadsheet never runs a student's name or email as a formula.
 */
function cell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

const HEADER = [
  "Student",
  "Email",
  "Videos completed",
  "Videos started",
  "Total videos",
  "Completion %",
  "Status",
  "Watch time (seconds)",
  "Unique watch time (seconds)",
  "Last active (UTC)",
  "Enrolled (UTC)",
  "Flags",
];

export function rosterToCsv(rows: CourseRosterEntry[]): string {
  const lines = [HEADER.map(cell).join(",")];

  for (const r of rows) {
    lines.push(
      [
        r.studentName,
        r.studentEmail,
        r.videosCompleted,
        r.videosStarted ?? "",
        r.totalVideos,
        r.completionPercentage,
        r.status ?? "",
        r.totalWatchTimeSeconds,
        r.uniqueWatchSeconds ?? "",
        r.lastAccessed ?? "",
        r.enrolledAt ?? "",
        (r.flags ?? []).join("; "),
      ]
        .map(cell)
        .join(",")
    );
  }

  // BOM so Excel opens UTF-8 names correctly.
  return "﻿" + lines.join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
