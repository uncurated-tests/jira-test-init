"use client";

import { useEffect, useState, useCallback } from "react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; email: string };
}

interface HistoryEntry {
  id: string;
  fromStatus: string;
  toStatus: string;
  createdAt: string;
  changedBy: { id: string; name: string };
}

interface TaskDetail {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string;
  assignee: { id: string; name: string; email: string } | null;
  comments: Comment[];
  statusHistory: HistoryEntry[];
}

interface Props {
  projectId: string;
  taskId: string;
  members: { id: string; name: string; email: string }[];
  onClose: () => void;
  onUpdate: () => void;
}

const VALID_TRANSITIONS: Record<string, string[]> = {
  BACKLOG: ["IN_PROGRESS"],
  IN_PROGRESS: ["REVIEW", "BACKLOG"],
  REVIEW: ["DONE", "IN_PROGRESS"],
  DONE: ["BACKLOG"],
};

const STATUS_LABELS: Record<string, string> = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  DONE: "Done",
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-200 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function TaskModal({ projectId, taskId, members, onClose, onUpdate }: Props) {
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [editAssignee, setEditAssignee] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editTags, setEditTags] = useState("");
  const [tab, setTab] = useState<"comments" | "history">("comments");

  const fetchTask = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/tasks/${taskId}`);
    if (res.ok) {
      const data = await res.json();
      setTask(data);
      setEditTitle(data.title);
      setEditDescription(data.description);
      setEditPriority(data.priority);
      setEditAssignee(data.assignee?.id || "");
      setEditDueDate(data.dueDate ? data.dueDate.split("T")[0] : "");
      setEditTags(data.tags);
    }
  }, [projectId, taskId]);

  useEffect(() => { fetchTask(); }, [fetchTask]);

  async function changeStatus(newStatus: string) {
    await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchTask();
    onUpdate();
  }

  async function saveEdits() {
    await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        description: editDescription,
        priority: editPriority,
        assigneeId: editAssignee || null,
        dueDate: editDueDate || null,
        tags: editTags,
      }),
    });
    setEditing(false);
    fetchTask();
    onUpdate();
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    await fetch(`/api/projects/${projectId}/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: comment }),
    });
    setComment("");
    fetchTask();
  }

  if (!task) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 text-gray-500">Loading...</div>
      </div>
    );
  }

  const transitions = VALID_TRANSITIONS[task.status] || [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto pt-12 pb-12">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              {editing ? (
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-xl font-bold border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <h2 className="text-xl font-bold">{task.title}</h2>
              )}
            </div>
            <div className="flex items-center gap-2 ml-4">
              {!editing && (
                <button onClick={() => setEditing(true)} className="text-sm text-blue-600 hover:underline">
                  Edit
                </button>
              )}
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
                &times;
              </button>
            </div>
          </div>

          {/* Status + transitions */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-medium text-gray-500">Status:</span>
            <span className="text-sm font-semibold bg-gray-100 px-2 py-1 rounded">
              {STATUS_LABELS[task.status]}
            </span>
            {transitions.map((s) => (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100"
              >
                Move to {STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          {/* Details */}
          {editing ? (
            <div className="space-y-3 mb-4">
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description"
                rows={3}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
                <select
                  value={editAssignee}
                  onChange={(e) => setEditAssignee(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="Tags (comma-sep)"
                  className="border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={saveEdits} className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm">
                  Save
                </button>
                <button onClick={() => setEditing(false)} className="text-gray-500 text-sm px-4 py-1.5">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-4">
              {task.description && <p className="text-sm text-gray-600 mb-3">{task.description}</p>}
              <div className="flex flex-wrap gap-2 text-sm">
                <span className={`px-2 py-0.5 rounded text-xs ${PRIORITY_COLORS[task.priority]}`}>
                  {task.priority}
                </span>
                {task.assignee && (
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                    Assigned: {task.assignee.name}
                  </span>
                )}
                {task.dueDate && (
                  <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
                {task.tags &&
                  task.tags.split(",").filter(Boolean).map((tag) => (
                    <span key={tag} className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs">
                      {tag.trim()}
                    </span>
                  ))}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="border-t pt-4">
            <div className="flex gap-4 mb-3">
              <button
                onClick={() => setTab("comments")}
                className={`text-sm font-medium pb-1 ${tab === "comments" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-400"}`}
              >
                Comments ({task.comments.length})
              </button>
              <button
                onClick={() => setTab("history")}
                className={`text-sm font-medium pb-1 ${tab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-400"}`}
              >
                History ({task.statusHistory.length})
              </button>
            </div>

            {tab === "comments" && (
              <div>
                <form onSubmit={addComment} className="flex gap-2 mb-3">
                  <input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm">
                    Post
                  </button>
                </form>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {task.comments.map((c) => (
                    <div key={c.id} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span className="font-medium text-gray-600">{c.author.name}</span>
                        <span>{new Date(c.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-sm">{c.content}</p>
                    </div>
                  ))}
                  {task.comments.length === 0 && (
                    <p className="text-gray-400 text-sm text-center py-4">No comments yet</p>
                  )}
                </div>
              </div>
            )}

            {tab === "history" && (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {task.statusHistory.map((h) => (
                  <div key={h.id} className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400 text-xs w-36 shrink-0">
                      {new Date(h.createdAt).toLocaleString()}
                    </span>
                    <span className="text-gray-600">
                      {h.changedBy.name} moved from{" "}
                      <span className="font-medium">{STATUS_LABELS[h.fromStatus] || "Created"}</span> to{" "}
                      <span className="font-medium">{STATUS_LABELS[h.toStatus]}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
