"use client";

interface Task {
  id: string;
  title: string;
  priority: string;
  dueDate: string | null;
  tags: string;
  assignee: { id: string; name: string } | null;
  _count: { comments: number };
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-200 text-gray-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

export default function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const tags = task.tags ? task.tags.split(",").filter(Boolean) : [];
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm p-3 cursor-pointer hover:shadow-md transition border border-gray-100"
    >
      <p className="font-medium text-sm">{task.title}</p>
      <div className="flex flex-wrap gap-1 mt-2">
        <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
        {tags.map((tag) => (
          <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
            {tag.trim()}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
        <span>{task.assignee?.name || "Unassigned"}</span>
        <div className="flex items-center gap-2">
          {task._count.comments > 0 && <span>{task._count.comments} comments</span>}
          {task.dueDate && (
            <span className={isOverdue ? "text-red-500 font-medium" : ""}>
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
