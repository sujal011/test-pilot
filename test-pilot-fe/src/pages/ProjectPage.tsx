import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { C } from "../theme";
import type { Project, Story } from "../types";
import { Btn, Card, Empty, Input, Modal, SectionTitle, Textarea } from "../components/ui/Primitives";
import { useToast } from "../components/ToastProvider";

export function ProjectPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddStory, setShowAddStory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{ title: string; description: string; base_url: string }>({
    title: "",
    description: "",
    base_url: "",
  });

  const pid = useMemo(() => projectId ?? "", [projectId]);

  useEffect(() => {
    let cancelled = false;
    if (!pid) return;

    const load = async () => {
      try {
        setLoading(true);

        // Minimal API assumptions: fetch all projects then pick one
        const projects = await api.get<Project[]>("/projects");
        const p = projects.find((x) => x.id === pid) ?? null;
        if (!cancelled) setProject(p);

        const s = await api.get<Story[]>(`/projects/${pid}/stories`);
        if (!cancelled) setStories(s);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setProject(null);
          setStories([]);
          showError("Failed to load project.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [pid, showError]);

  const addStory = async () => {
    if (!pid || !form.title.trim()) return;
    try {
      setSaving(true);
      const data = await api.post<Story>(`/projects/${pid}/stories`, form);
      setStories((prev) => [...prev, data]);
      setForm({ title: "", description: "", base_url: "" });
      setShowAddStory(false);
      showSuccess("User story created.");
    } catch (err) {
      showError("Failed to create user story.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            background: C.blueFaint,
            border: "none",
            cursor: "pointer",
            color: C.blue,
            borderRadius: 8,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          ← Projects
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>Project</div>
          <h2
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 700,
              color: C.navy,
            }}
          >
            {project?.name ?? (loading ? "Loading…" : "Unknown Project")}
          </h2>
        </div>
        <Btn onClick={() => setShowAddStory(true)} disabled={!pid}>
          + User Story
        </Btn>
      </div>

      {project?.description && (
        <Card style={{ marginBottom: 16, background: C.blueFaint }}>
          <p style={{ margin: 0, fontSize: 13, color: C.textMid }}>{project.description}</p>
        </Card>
      )}

      <SectionTitle>{`User Stories (${stories.length})`}</SectionTitle>

      {loading ? (
        <Empty icon="⟳" message="Loading…" />
      ) : stories.length === 0 ? (
        <Empty icon="📖" message="No user stories yet. Add one to get started." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {stories.map((s) => (
            <Card
              key={s.id}
              style={{ cursor: "pointer" }}
              onClick={() => navigate(`/projects/${pid}/stories/${s.id}`)}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 13.5,
                      color: C.navy,
                      marginBottom: 3,
                    }}
                  >
                    {s.title}
                  </div>
                  {s.description && (
                    <div
                      style={{
                        fontSize: 12,
                        color: C.textMuted,
                        marginBottom: 4,
                        lineHeight: 1.5,
                      }}
                    >
                      {s.description}
                    </div>
                  )}
                  {s.base_url && (
                    <span
                      style={{
                        fontSize: 11,
                        color: C.blue,
                        background: C.blueFaint,
                        borderRadius: 5,
                        padding: "2px 8px",
                        display: "inline-block",
                      }}
                    >
                      ↗ {s.base_url}
                    </span>
                  )}
                </div>
                <span style={{ color: C.blue, fontSize: 12, flexShrink: 0 }}>→</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showAddStory && (
        <Modal title="New User Story" onClose={() => setShowAddStory(false)}>
          <Input
            label="Title"
            value={form.title}
            onChange={(v) => setForm((f) => ({ ...f, title: v }))}
            placeholder="As a user, I want to…"
            required
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(v) => setForm((f) => ({ ...f, description: v }))}
            placeholder="Describe the feature or behaviour…"
          />
          <Input
            label="Base URL"
            value={form.base_url}
            onChange={(v) => setForm((f) => ({ ...f, base_url: v }))}
            placeholder="https://myapp.com"
          />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 4,
            }}
          >
            <Btn variant="ghost" onClick={() => setShowAddStory(false)}>
              Cancel
            </Btn>
            <Btn onClick={addStory} disabled={saving || !form.title.trim()}>
              {saving ? "Saving…" : "Create Story"}
            </Btn>
          </div>
        </Modal>
      )}
    </>
  );
}

