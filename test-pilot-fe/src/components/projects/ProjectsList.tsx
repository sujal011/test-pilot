import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Project, TestRun } from "../../types";
import { CreateProjectModal } from "./CreateProjectModal";

interface ProjectsListProps {
  onSelect: (project: Project) => void;
}

export function ProjectsList({ onSelect }: ProjectsListProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [recentRuns, setRecentRuns] = useState<TestRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, recentRunsData] = await Promise.all([
          api.get<Project[]>("/projects"),
          api.get<TestRun[]>("/testruns/recent?limit=5"),
        ]);
        setProjects(projectsData);
        setRecentRuns(recentRunsData);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-10">
        <div className="animate-pulse flex flex-col gap-6">
          <div className="h-8 bg-gray-200 w-32 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-12">
      {/* Projects Section */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-text-main text-2xl font-bold tracking-tight">Projects</h1>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="h-10 px-4 bg-primary text-white text-sm font-bold rounded hover:bg-primary/90 transition-colors"
          >
            New Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="border-2 border-dashed border-border-color rounded-lg py-12 flex flex-col items-center justify-center text-text-muted">
            <span className="material-symbols-outlined text-4xl mb-2">folder_open</span>
            <p className="font-medium">No projects yet</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-4 text-primary font-bold hover:underline"
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                onClick={() => onSelect(project)}
                className="bg-surface border border-border-color rounded p-6 flex flex-col gap-4 cursor-pointer hover:border-gray-400 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-text-main text-lg font-bold leading-tight group-hover:text-primary transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-text-muted text-sm font-medium">{project.stories_count || 0} Stories</p>
                  </div>
                  {project.last_run_status === "passed" ? (
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-success/10 text-success">
                      <span className="material-symbols-outlined text-base">check_circle</span>
                    </div>
                  ) : project.last_run_status === "failed" ? (
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-error/10 text-error">
                      <span className="material-symbols-outlined text-base">error</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-400">
                      <span className="material-symbols-outlined text-base">help</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-border-color flex items-center justify-between text-sm">
                  <span className="text-text-muted">
                    {project.success_rate !== undefined ? `${Math.round(project.success_rate)}% Success` : "No runs"}
                  </span>
                  <span className={`font-medium flex items-center gap-1.5 ${
                    project.last_run_status === "passed" ? "text-success" : 
                    project.last_run_status === "failed" ? "text-error" : 
                    "text-text-muted"
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${
                      project.last_run_status === "passed" ? "bg-success" : 
                      project.last_run_status === "failed" ? "bg-error" : 
                      "bg-gray-300"
                    }`} />
                    {project.last_run_status === "passed" ? "Passed" : 
                     project.last_run_status === "failed" ? "Failed" : 
                     "Incomplete"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity Section */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-border-color pb-4">
          <h2 className="text-text-main text-xl font-bold tracking-tight">Recent Activity</h2>
          <button className="text-primary text-sm font-medium hover:underline">View All</button>
        </div>

        <div className="bg-surface border border-border-color rounded overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-background-light border-b border-border-color text-text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Test Run ID</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Duration</th>
                <th className="px-6 py-3 font-medium">Trigger</th>
                <th className="px-6 py-3 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color">
              {recentRuns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-text-muted italic">
                    No recent activity found
                  </td>
                </tr>
              ) : (
                recentRuns.map((run) => (
                  <tr key={run.id} className="hover:bg-background-light/50 transition-colors cursor-default">
                    <td className="px-6 py-4 font-mono text-xs text-text-main truncate max-w-[200px]">
                      {run.id}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                        run.status === "passed" ? "bg-success/10 text-success border-success/20" : 
                        run.status === "failed" ? "bg-error/10 text-error border-error/20" : 
                        "bg-gray-100 text-gray-600 border-gray-200"
                      }`}>
                        {run.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-text-muted font-medium">
                      {run.duration_seconds !== undefined ? `${Math.round(run.duration_seconds)}s` : "--"}
                    </td>
                    <td className="px-6 py-4 text-text-muted capitalize">
                      {run.trigger_type || "manual"}
                    </td>
                    <td className="px-6 py-4 text-right text-text-muted font-medium">
                      {new Date(run.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>

      {isModalOpen && (
        <CreateProjectModal
          onClose={() => setIsModalOpen(false)}
          onCreated={(newProject) => {
            setProjects([newProject, ...projects]);
          }}
        />
      )}
    </>
  );
}

