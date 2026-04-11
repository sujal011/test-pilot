import { useState } from "react";
import { Modal, Input, Textarea, Btn } from "../ui/Primitives";
import { api } from "../../lib/api";
import type { Project } from "../../types";

interface CreateProjectModalProps {
  onClose: () => void;
  onCreated: (project: Project) => void;
}

export function CreateProjectModal({ onClose, onCreated }: CreateProjectModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const newProject = await api.post<Project>("/projects", {
        name,
        description,
      });
      onCreated(newProject);
      onClose();
    } catch (err) {
      console.error("Failed to create project:", err);
      setError("Failed to create project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Create New Project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <Input
          label="Project Name"
          value={name}
          onChange={setName}
          placeholder="e.g. My Website E2E Tests"
          required
        />
        <Textarea
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Briefly describe what this project tests..."
          rows={3}
        />
        
        {error && (
          <p className="text-error text-xs font-medium mb-2">{error}</p>
        )}

        <div className="flex justify-end gap-3 mt-4">
          <Btn variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Btn>
          <Btn type="submit" disabled={loading || !name.trim()} style={{ opacity: loading ? 0.7 : 1 }}>
            {loading ? "Creating..." : "Create Project"}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}
