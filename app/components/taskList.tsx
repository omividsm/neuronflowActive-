"use client";

import { useMemo } from "react";
import { Check, Circle, Clock3, Flag, MessageSquareText, MoreHorizontal } from "lucide-react";

type TaskStatus = "In Progress" | "To Do" | "Done" | string;
type TaskPriority = "High" | "Medium" | "Low" | string;

interface TaskListProps {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onClick?: () => void;
  assignee?: string;
  tag?: string;
}

const statusStyles: Record<string, string> = {
  "In Progress": "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  "To Do": "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  Done: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
};

const priorityStyles: Record<string, string> = {
  High: "text-rose-600",
  Medium: "text-amber-600",
  Low: "text-emerald-600",
};

export default function TaskList({
  title,
  description,
  status,
  priority,
  dueDate,
  checked = false,
  onCheckedChange,
  onClick,
  assignee,
  tag,
}: TaskListProps) {
  const statusClass = status ? statusStyles[status] ?? "bg-slate-100 text-slate-600 ring-1 ring-slate-200" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  const priorityClass = priority ? priorityStyles[priority] ?? "text-slate-500" : "text-slate-500";

 return (
  <div
    onClick={onClick}
    className={`group flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md ${
      checked ? "ring-2 ring-sky-200" : ""
    }`}
  >
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCheckedChange?.(!checked);
      }}
      className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
        checked
          ? "border-sky-500 bg-sky-500 text-white"
          : "border-slate-300 bg-white text-transparent hover:border-sky-400"
      }`}
      aria-label={checked ? "Unselect task" : "Select task"}
    >
      <Check size={13} strokeWidth={3} />
    </button>

    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {tag && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700 ring-1 ring-violet-200">
                <MessageSquareText size={11} />
                {tag}
              </span>
            )}

            {status && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  status === "In Progress"
                    ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                    : status === "To Do"
                    ? "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                    : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                }`}
              >
                <Circle size={8} fill="currentColor" strokeWidth={0} />
                {status}
              </span>
            )}
          </div>

          <h3 className="mt-2 truncate text-[14px] font-semibold text-slate-900 group-hover:text-sky-700">
            {title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-slate-500">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100"
          aria-label="More options"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span
          className={`inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 ${
            priority === "High"
              ? "text-rose-600"
              : priority === "Medium"
              ? "text-amber-600"
              : "text-emerald-600"
          }`}
        >
          <Flag size={11} />
          {priority}
        </span>

        <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-slate-600">
          <Clock3 size={11} />
          {dueDate}
        </span>

        {assignee && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            {assignee}
          </span>
        )}
      </div>
    </div>
  </div>
)};