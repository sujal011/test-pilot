import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { C } from "../../theme";
import type { Project } from "../../types";
import { Btn, Card, Empty, Input, Modal, SectionTitle, Textarea } from "../ui/Primitives";
import { useToast } from "../ToastProvider";

interface ProjectsListProps {
  onSelect: (project: Project) => void;
}

export function ProjectsList({ onSelect }: ProjectsListProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<{ name: string; description: string }>({
    name: "",
    description: "",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { showError, showSuccess } = useToast();

  useEffect(() => {
    api
      .get<Project[]>("/projects")
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch((err) => {
        setProjects([]);
        setLoading(false);
        showError("Failed to load projects.");
        console.error(err);
      });
  }, [showError]);

  const addProject = async () => {
    if (!form.name.trim()) return;
    try {
      setSaving(true);
      const data = await api.post<Project>("/projects", form);
      setProjects((prev) => [data, ...prev]);
      setForm({ name: "", description: "" });
      setShowAdd(false);
      showSuccess("Project created.");
    } catch (err) {
      showError("Failed to create project.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionTitle action={<Btn onClick={() => setShowAdd(true)}>+ New Project</Btn>}>
        Projects
      </SectionTitle>

      {loading ? (
        <Empty icon="⟳" message="Loading…" />
      ) : projects.length === 0 ? (
        <Empty icon="🗂" message="No projects yet. Create your first one." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {projects.map((p) => (
            <Card
              key={p.id}
              style={{ cursor: "pointer" }}
              onClick={() => onSelect(p)}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      color: C.navy,
                      marginBottom: 3,
                    }}
                  >
                    {p.name}
                  </div>
                  {p.description && (
                    <div style={{ fontSize: 12, color: C.textMuted }}>{p.description}</div>
                  )}
                  <div
                    style={{
                      fontSize: 11,
                      color: C.border,
                      marginTop: 5,
                    }}
                  >
                    {new Date(p.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
                <span style={{ color: C.blue, fontSize: 16 }}>→</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showAdd && (
        <Modal title="New Project" onClose={() => setShowAdd(false)}>
          <Input
            label="Project Name"
            value={form.name}
            onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            placeholder="My App E2E Tests"
            required
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(v) => setForm((f) => ({ ...f, description: v }))}
            placeholder="What are you testing?"
            rows={2}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 4,
            }}
          >
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>
              Cancel
            </Btn>
            <Btn onClick={addProject} disabled={saving || !form.name.trim()}>
              {saving ? "Saving…" : "Create Project"}
            </Btn>
          </div>
        </Modal>
      )}
    </>
  );
}

