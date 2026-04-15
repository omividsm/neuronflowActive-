"use client";
import {
  Search,
  Menu,
  Plus,
  Bell,
  CheckCircle,
  Circle,
  Calendar,
  Tag,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Filter,
  SortDesc,
  Copy,
  Link as LinkIcon,
  User,
  X,
  Check,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "../../../utils/supabase/client";
import type { User } from "@supabase/supabase-js";

type Task = {
  id: string;
  user_id: string;
  issue_number: number;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  due_date: string | null;
  assignee_id: string | null;
  assignee_avatar: string | null;
  assignee_name: string | null;
  created_at: string;
};

type NewTask = {
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  due_date: string;
};

export default function Page() {
  const supabase = useMemo(() => createClient(), []);

  const [modal, setModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["in-progress", "pending"])
  );
  const [newTask, setNewTask] = useState<NewTask>({
    title: "",
    description: "",
    priority: "medium",
    due_date: "",
  });
  const [error, setError] = useState<string | null>(null);

  // Get current user session
  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Fetch user's tasks + setup real-time subscription
  useEffect(() => {
    if (!user) return;

    const fetchTasks = async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching tasks:", error);
        setError("Failed to load tasks");
      } else {
        setTasks(data || []);
      }
    };

    fetchTasks();

    const channel = supabase
      .channel(`tasks-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setTasks((prev) => [payload.new as Task, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setTasks((prev) =>
              prev.map((t) =>
                t.id === payload.new.id ? (payload.new as Task) : t
              )
            );
          } else if (payload.eventType === "DELETE") {
            setTasks((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase]);

  // Close modal on Escape + prevent body scroll
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal(false);
        setSelectedTask(null);
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = modal ? "hidden" : "unset";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [modal]);

  // Create new task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTask.title.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      // Get next issue number
      const maxIssue = tasks.reduce((max, t) => Math.max(max, t.issue_number || 0), 140);
      const nextIssue = maxIssue + 1;

      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: user.id,
          issue_number: nextIssue,
          title: newTask.title.trim(),
          description: newTask.description.trim(),
          priority: newTask.priority,
          due_date: newTask.due_date || null,
          status: "pending",
          assignee_id: user.id,
          assignee_avatar: user.user_metadata?.avatar_url || null,
          assignee_name: user.user_metadata?.full_name || user.email,
        })
        .select()
        .single();

      if (error) throw error;

      setNewTask({ title: "", description: "", priority: "medium", due_date: "" });
      setModal(false);
    } catch (err: any) {
      console.error("Error creating task:", err);
      setError(err.message || "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle task status
  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );

    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", task.id);

    if (error) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      );
      console.error("Error updating task:", error);
    }
  };

  // Delete task
  const deleteTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedTask?.id === id) setSelectedTask(null);
    const newSelected = new Set(selectedTasks);
    newSelected.delete(id);
    setSelectedTasks(newSelected);
    
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) console.error("Error deleting task:", error);
  };

  // Toggle section expand/collapse
  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  // Toggle task selection
  const toggleTaskSelection = (taskId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  };

  // Select all in section
  const selectAllInSection = (sectionTasks: Task[]) => {
    const allSelected = sectionTasks.every((t) => selectedTasks.has(t.id));
    const newSelected = new Set(selectedTasks);
    
    if (allSelected) {
      sectionTasks.forEach((t) => newSelected.delete(t.id));
    } else {
      sectionTasks.forEach((t) => newSelected.add(t.id));
    }
    setSelectedTasks(newSelected);
  };

  // Utilities
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600";
      case "medium":
        return "text-amber-600";
      case "low":
        return "text-emerald-600";
      default:
        return "text-slate-600";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "in-progress":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  // Group tasks by status
  const groupedTasks = {
    "in-progress": tasks.filter((t) => t.status === "in-progress"),
    pending: tasks.filter((t) => t.status === "pending"),
    completed: tasks.filter((t) => t.status === "completed"),
  };

  const sectionLabels = {
    "in-progress": "In Progress",
    pending: "To Do",
    completed: "Completed",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-900">Please sign in</h2>
          <p className="mt-2 text-slate-500">
            You need to be authenticated to view your tasks.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* ========== HEADER ========== */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white px-5 py-3">
        <div className="mx-auto max-w-[1600px]">
          {/* Top row */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                aria-label="Toggle menu"
              >
                <Menu size={18} />
              </button>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                <Search size={16} className="text-slate-400" />
                <input
                  placeholder="Search tasks, docs, or jump to..."
                  className="w-[300px] bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
                <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                  ⌘ K
                </kbd>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white" />
              </button>
              <button
                onClick={() => setModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">New Task</span>
              </button>
            </div>
          </div>

          {/* Second row - Tabs and filters */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 text-sm font-medium text-slate-900 bg-slate-100 rounded-lg">
                All Issues
              </button>
              <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">
                Active
              </button>
              <button className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">
                Backlog
              </button>
              
              <div className="h-5 w-px bg-slate-200 mx-2" />
              
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200">
                <Filter size={14} />
                Status
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200">
                <User size={14} />
                Assignee
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200">
                <Tag size={14} />
                Project
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">
                <Plus size={14} />
                Filter
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">
                <SortDesc size={14} />
                Sort
              </button>
              <button className="p-1.5 text-slate-600 hover:bg-slate-50 rounded-lg">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ========== MAIN CONTENT ========== */}
      <main className="mx-auto max-w-[1600px]">
        <div className="flex">
          {/* Task List */}
          <div className={`flex-1 p-5 ${selectedTask ? 'w-2/3' : 'w-full'}`}>
            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-6">
              {Object.entries(groupedTasks).map(([status, sectionTasks]) => {
                if (sectionTasks.length === 0) return null;
                const isExpanded = expandedSections.has(status);

                return (
                  <div key={status}>
                    {/* Section Header */}
                    <div
                      className="flex items-center justify-between mb-3 cursor-pointer group"
                      onClick={() => toggleSection(status)}
                    >
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown size={16} className="text-slate-400" />
                        ) : (
                          <ChevronUp size={16} className="text-slate-400" />
                        )}
                        <h3 className="text-sm font-semibold text-slate-700">
                          {sectionLabels[status as keyof typeof sectionLabels]}
                        </h3>
                        <span className="text-xs text-slate-400">
                          {sectionTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectAllInSection(sectionTasks);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-xs text-slate-500 hover:text-slate-700"
                      >
                        {sectionTasks.every((t) => selectedTasks.has(t.id))
                          ? "Deselect all"
                          : "Select all"}
                      </button>
                    </div>

                    {/* Tasks */}
                    {isExpanded && (
                      <div className="space-y-1">
                        {sectionTasks.map((task) => {
                          const isSelected = selectedTasks.has(task.id);
                          const isTaskSelected = selectedTask?.id === task.id;

                          return (
                            <div
                              key={task.id}
                              onClick={() => setSelectedTask(task)}
                              className={`group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                                isTaskSelected
                                  ? "bg-blue-50 border border-blue-200"
                                  : "hover:bg-slate-50 border border-transparent"
                              }`}
                            >
                              {/* Checkbox */}
                              <div
                                onClick={(e) => toggleTaskSelection(task.id, e)}
                                className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center ${
                                  isSelected
                                    ? "bg-blue-600 border-blue-600"
                                    : "border-slate-300 group-hover:border-slate-400"
                                }`}
                              >
                                {isSelected && <Check size={12} className="text-white" />}
                              </div>

                              {/* Task Number */}
                              <span className="text-xs text-slate-400 font-mono flex-shrink-0">
                                NF-{task.issue_number}
                              </span>

                              {/* Title */}
                              <span
                                className={`flex-1 text-sm truncate ${
                                  task.status === "completed"
                                    ? "text-slate-400 line-through"
                                    : "text-slate-700"
                                }`}
                              >
                                {task.title}
                              </span>

                              {/* Status Badge */}
                              <span
                                className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                                  task.status
                                )}`}
                              >
                                {task.status === "in-progress"
                                  ? "In Progress"
                                  : task.status === "completed"
                                  ? "Done"
                                  : "To Do"}
                              </span>

                              {/* Priority */}
                              <span
                                className={`hidden lg:inline-flex items-center gap-1 text-xs font-medium ${getPriorityColor(
                                  task.priority
                                )}`}
                              >
                                {task.priority === "high" && "🔴"}
                                {task.priority === "medium" && "🟡"}
                                {task.priority === "low" && "🟢"}
                                {task.priority.charAt(0).toUpperCase() +
                                  task.priority.slice(1)}
                              </span>

                              {/* Due Date */}
                              <span
                                className={`hidden sm:inline-flex text-xs ${
                                  task.due_date &&
                                  new Date(task.due_date) < new Date() &&
                                  task.status !== "completed"
                                    ? "text-red-600 font-medium"
                                    : "text-slate-500"
                                }`}
                              >
                                {formatDate(task.due_date)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {tasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                  <Circle className="mx-auto h-12 w-12 text-slate-300" />
                  <h3 className="mt-4 text-lg font-medium text-slate-900">
                    No tasks yet
                  </h3>
                  <p className="mt-1 text-slate-500">
                    Create your first task to get started!
                  </p>
                  <button
                    onClick={() => setModal(true)}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <Plus size={16} /> Add a task
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Detail Panel */}
          {selectedTask && (
            <div className="w-1/3 border-l border-slate-200 bg-white p-6 overflow-y-auto max-h-[calc(100vh-140px)]">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">NF-{selectedTask.issue_number}</span>
                  <button className="p-1 hover:bg-slate-100 rounded">
                    <LinkIcon size={14} className="text-slate-400" />
                  </button>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="p-1 hover:bg-slate-100 rounded"
                >
                  <X size={18} className="text-slate-400" />
                </button>
              </div>

              {/* Title */}
              <h1 className="text-xl font-semibold text-slate-900 mb-6">
                {selectedTask.title}
              </h1>

              {/* Meta Info */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Status</span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                      selectedTask.status
                    )}`}
                  >
                    {selectedTask.status === "in-progress"
                      ? "In Progress"
                      : selectedTask.status === "completed"
                      ? "Done"
                      : "To Do"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Assignee</span>
                  <div className="flex items-center gap-2">
                    {selectedTask.assignee_avatar ? (
                      <img
                        src={selectedTask.assignee_avatar}
                        alt={selectedTask.assignee_name || ""}
                        className="w-6 h-6 rounded-full"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                        <User size={14} className="text-blue-600" />
                      </div>
                    )}
                    <span className="text-sm font-medium text-slate-700">
                      {selectedTask.assignee_name || "Unassigned"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Priority</span>
                  <span
                    className={`text-sm font-medium ${getPriorityColor(
                      selectedTask.priority
                    )}`}
                  >
                    {selectedTask.priority.charAt(0).toUpperCase() +
                      selectedTask.priority.slice(1)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Due Date</span>
                  <span className="text-sm text-slate-700">
                    {formatDate(selectedTask.due_date) || "No date"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Repository</span>
                  <span className="text-sm text-slate-700">neuronflow-core</span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Description
                </h3>
                <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {selectedTask.description || (
                    <span className="text-slate-400 italic">No description provided</span>
                  )}
                </div>
              </div>

              {/* Acceptance Criteria */}
              {selectedTask.description && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Acceptance Criteria:
                  </h3>
                  <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                    <li>Setup Auth0 tenant for staging</li>
                    <li>Implement NextAuth provider</li>
                    <li>Migrate existing test users</li>
                  </ul>
                </div>
              )}

              {/* AI Summary */}
              <div className="border-t border-slate-200 pt-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                  AI Summary
                </h3>
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
                  This task is critical for the upcoming Q4 enterprise launch. It blocks 3 other
                  tickets related to user provisioning. Recommend completing the NextAuth provider
                  implementation first.
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Selection Toolbar */}
      {selectedTasks.size > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="flex items-center gap-4 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg">
            <span className="text-sm font-medium bg-blue-600 px-2 py-0.5 rounded">
              {selectedTasks.size} selected
            </span>
            <div className="h-4 w-px bg-slate-600" />
            <button className="flex items-center gap-1.5 text-sm hover:text-blue-300 transition-colors">
              <CheckCircle size={16} />
              Mark done
            </button>
            <button className="flex items-center gap-1.5 text-sm hover:text-blue-300 transition-colors">
              <User size={16} />
              Assign
            </button>
            <button className="flex items-center gap-1.5 text-sm hover:text-blue-300 transition-colors">
              <Tag size={16} />
              Labels
            </button>
            <div className="h-4 w-px bg-slate-600" />
            <button
              onClick={() => {
                selectedTasks.forEach((id) => deleteTask(id));
              }}
              className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 size={16} />
              Delete
            </button>
            <button
              onClick={() => setSelectedTasks(new Set())}
              className="ml-2 p-1 hover:bg-slate-700 rounded"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ========== NEW TASK MODAL ========== */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" />
          <div
            className="relative z-10 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 id="modal-title" className="text-lg font-semibold text-slate-900">
                  Create New Task
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Add a new task to your backlog
                </p>
              </div>
              <button
                onClick={() => setModal(false)}
                className="p-1 hover:bg-slate-100 rounded-lg"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Title *
                </label>
                <input
                  id="title"
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g., Implement Auth0 integration"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  placeholder="Add a detailed description..."
                  rows={4}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="priority"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Priority
                  </label>
                  <select
                    id="priority"
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        priority: e.target.value as "low" | "medium" | "high",
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="due_date"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Due date
                  </label>
                  <input
                    id="due_date"
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) =>
                      setNewTask({ ...newTask, due_date: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModal(false);
                    setError(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !newTask.title.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Create Task
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}