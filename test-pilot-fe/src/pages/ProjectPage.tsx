import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Project, Story } from "../types";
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
  const [form, setForm] = useState({ title: "", description: "", base_url: "" });

  useEffect(() => {
    if (!projectId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const [proj, sts] = await Promise.all([
          api.get<Project>(`/projects/${projectId}`), 
          api.get<Story[]>(`/projects/${projectId}/stories`)
        ]);
        
        setProject(proj);
        setStories(sts);
      } catch (err) {
        console.error(err);
        showError("Failed to load project data.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [projectId, showError]);

  const addStory = async () => {
    if (!projectId || !form.title.trim()) return;
    try {
      setSaving(true);
      const data = await api.post<Story>(`/projects/${projectId}/stories`, form);
      setStories((prev) => [...prev, data]);
      setForm({ title: "", description: "", base_url: "" });
      setShowAddStory(false);
      showSuccess("User story created.");
    } catch (err) {
      showError("Failed to create user story.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse flex gap-8">
      <div className="w-60 h-64 bg-gray-200 rounded"></div>
      <div className="flex-1 h-96 bg-gray-200 rounded"></div>
    </div>;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <aside className="w-full lg:w-60 flex flex-col gap-6">
        <div className="bg-surface border border-border-color rounded p-6">
          <div className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Project</div>
          <h2 className="text-text-main text-xl font-bold mb-4">{project?.name}</h2>
          
          <div className="space-y-4">
            <div>
              <div className="text-xs text-text-muted mb-1">Success Rate</div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-text-main">
                  {project?.success_rate !== undefined ? `${Math.round(project.success_rate)}%` : "--"}
                </div>
                <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-success transition-all duration-1000" 
                    style={{ width: `${project?.success_rate || 0}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border-color grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-text-muted mb-1">Stories</div>
                <div className="text-lg font-bold text-text-main">{stories.length}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Status</div>
                <div className="flex items-center gap-1.5 text-success text-sm font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" />
                  Active
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-text-muted font-medium hover:text-primary transition-colors px-1"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Projects
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h3 className="text-text-main text-xl font-bold tracking-tight">User Stories</h3>
          <button 
            onClick={() => setShowAddStory(true)}
            className="px-4 py-2 bg-primary text-white text-sm font-bold rounded hover:bg-primary/90 transition-colors"
          >
            New Story
          </button>
        </div>

        <div className="bg-surface border border-border-color rounded overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-background-light border-b border-border-color text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Title</th>
                <th className="px-6 py-3 font-medium">Base URL</th>
                <th className="px-6 py-3 font-medium">Test Cases</th>
                <th className="px-6 py-3 font-medium">Success Rate</th>
                <th className="px-6 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color">
              {stories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-text-muted">
                    <p className="font-medium mb-1">No user stories defined</p>
                    <p className="text-xs">Define your first user flow to start testing.</p>
                  </td>
                </tr>
              ) : (
                stories.map((story) => (
                  <tr 
                    key={story.id} 
                    className="hover:bg-background-light/30 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/projects/${projectId}/stories/${story.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="text-text-main font-bold mb-0.5 group-hover:text-primary transition-colors">{story.title}</div>
                      <div className="text-text-muted text-xs truncate max-w-[200px]">{story.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-primary font-medium underline decoration-primary/20 underline-offset-2">
                        {story.base_url?.replace("https://", "").replace("http://", "")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-text-muted font-medium">
                      {story.test_cases_count || 0} Cases
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-text-main font-bold">
                          {story.success_rate !== undefined ? `${Math.round(story.success_rate * 100) / 100}%` : "--"}
                        </span>
                        <div className="w-12 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-success" 
                            style={{ width: `${story.success_rate || 0}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">chevron_right</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Story Modal */}
      {showAddStory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-surface w-full max-w-lg rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-border-color flex items-center justify-between">
              <h4 className="text-text-main font-bold">Define New User Story</h4>
              <button onClick={() => setShowAddStory(false)} className="text-text-muted hover:text-text-main">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Story Title</label>
                <input 
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full h-10 px-3 bg-background-light border border-border-color rounded focus:border-primary outline-none text-sm transition-colors"
                  placeholder="As a user, I want to..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Description</label>
                <textarea 
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light border border-border-color rounded focus:border-primary outline-none text-sm min-h-[100px] resize-none transition-colors"
                  placeholder="Additional context or requirements..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Base URL</label>
                <input 
                  type="url"
                  value={form.base_url}
                  onChange={(e) => setForm({ ...form, base_url: e.target.value })}
                  className="w-full h-10 px-3 bg-background-light border border-border-color rounded focus:border-primary outline-none text-sm transition-colors"
                  placeholder="https://example.com"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-background-light border-t border-border-color flex justify-end gap-3">
              <button 
                onClick={() => setShowAddStory(false)}
                className="px-4 py-2 text-sm font-bold text-text-muted hover:text-text-main"
              >
                Cancel
              </button>
              <button 
                onClick={addStory}
                disabled={saving || !form.title.trim()}
                className="px-6 py-2 bg-primary text-white text-sm font-bold rounded hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Story"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

