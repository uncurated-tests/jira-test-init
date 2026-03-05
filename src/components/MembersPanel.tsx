"use client";

import { useState } from "react";

interface Membership {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
}

interface Props {
  projectId: string;
  memberships: Membership[];
  onClose: () => void;
  onUpdate: () => void;
}

export default function MembersPanel({ projectId, memberships, onClose, onUpdate }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [error, setError] = useState("");

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/projects/${projectId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });
    if (res.ok) {
      setEmail("");
      onUpdate();
    } else {
      const data = await res.json();
      setError(data.error);
    }
  }

  async function removeMember(userId: string) {
    await fetch(`/api/projects/${projectId}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    onUpdate();
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Members</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-sm">
          Close
        </button>
      </div>
      <div className="space-y-2 mb-4">
        {memberships.map((m) => (
          <div key={m.id} className="flex items-center justify-between text-sm">
            <span>
              {m.user.name} <span className="text-gray-400">({m.user.email})</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{m.role}</span>
              {m.role !== "owner" && (
                <button
                  onClick={() => removeMember(m.user.id)}
                  className="text-red-400 hover:text-red-600 text-xs"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={addMember} className="flex gap-2">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Add by email"
          type="email"
          required
          className="flex-1 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="border rounded-lg px-2 py-1.5 text-sm">
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700">
          Add
        </button>
      </form>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
}
