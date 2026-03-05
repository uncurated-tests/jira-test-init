"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import CreateTaskForm from "@/components/CreateTaskForm";
import MembersPanel from "@/components/MembersPanel";

interface Member {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string;
  assignee: { id: string; name: string; email: string } | null;
  _count: { comments: number };
}

interface Project {
  id: string;
  name: string;
  description: string;
  memberships: Member[];
  tasks: Task[];
}

const STATUSES = ["BACKLOG", "IN_PROGRESS", "REVIEW", "DONE"];
const STATUS_LABELS: Record<string, string> = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  DONE: "Done",
};
const STATUS_COLORS: Record<string, string> = {
  BACKLOG: "bg-gray-100 border-gray-300",
  IN_PROGRESS: "bg-blue-50 border-blue-300",
  REVIEW: "bg-yellow-50 border-yellow-300",
  DONE: "bg-green-50 border-green-300",
};

export default function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showMembers, setShowMembers] = useState(false);

  const fetchProject = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}`);
    if (res.ok) setProject(await res.json());
  }, [projectId]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  if (!project) {
    return <div className="text-gray-500 text-center py-12">Loading project...</div>;
  }

  const members = project.memberships.map((m) => m.user);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && <p className="text-gray-500 text-sm mt-1">{project.description}</p>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowMembers(!showMembers)}
            className="border px-3 py-1.5 rounded-lg text-sm hover:bg-gray-50"
          >
            Members ({project.memberships.length})
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700 font-medium"
          >
            Add Task
          </button>
        </div>
      </div>

      {showMembers && (
        <MembersPanel
          projectId={projectId}
          memberships={project.memberships}
          onClose={() => setShowMembers(false)}
          onUpdate={fetchProject}
        />
      )}

      {showCreateForm && (
        <CreateTaskForm
          projectId={projectId}
          members={members}
          onClose={() => setShowCreateForm(false)}
          onCreated={fetchProject}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {STATUSES.map((status) => (
          <div key={status} className={`rounded-xl border-2 p-3 ${STATUS_COLORS[status]} min-h-[200px]`}>
            <h3 className="text-sm font-semibold mb-3 text-gray-700">
              {STATUS_LABELS[status]}
              <span className="ml-2 text-xs text-gray-400">
                {project.tasks.filter((t) => t.status === status).length}
              </span>
            </h3>
            <div className="space-y-2">
              {project.tasks
                .filter((t) => t.status === status)
                .map((task) => (
                  <TaskCard key={task.id} task={task} onClick={() => setSelectedTask(task.id)} />
                ))}
            </div>
          </div>
        ))}
      </div>

      {selectedTask && (
        <TaskModal
          projectId={projectId}
          taskId={selectedTask}
          members={members}
          onClose={() => setSelectedTask(null)}
          onUpdate={fetchProject}
        />
      )}
    </div>
  );
}
