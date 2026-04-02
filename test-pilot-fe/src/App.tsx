import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import { ToastProvider } from "./components/ToastProvider";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectPage } from "./pages/ProjectPage";
import { StoryPage } from "./pages/StoryPage";
import { TestCasePage } from "./pages/TestCasePage";

function Breadcrumb() {
  const { projectId } = useParams();

  if (!projectId) return null;

  return (
    <div className="bg-white border-b border-border-color">
      <div className="max-w-[1200px] mx-auto px-10 py-3">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Link
            to="/"
            className="text-primary font-bold hover:underline"
          >
            Projects
          </Link>
          <span>/</span>
          <span className="text-text-main font-medium">{projectId}</span>
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  return (
    <div className="bg-background-light min-h-screen font-display">
      <ToastProvider>
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between border-b border-border-color bg-surface px-10 h-16 sticky top-0 z-[100]">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-primary flex items-center justify-center">
              <span className="material-symbols-outlined" style={{ fontSize: "24px" }}>rocket_launch</span>
            </Link>
            <Link to="/" className="text-text-main text-xl font-bold tracking-[-0.02em] no-underline">
              Testpilot
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-text-muted font-medium hover:text-text-main transition-colors"
            >
              API Docs ↗
            </a>
            <div className="flex items-center gap-4">
              <div
                title="Backend connected"
                className="w-2 h-2 rounded-full bg-success shadow-[0_0_6px_rgba(16,185,129,0.5)]"
              />
              <div 
                className="w-8 h-8 rounded-full border border-border-color bg-cover bg-center"
                style={{ backgroundImage: 'url("https://ui-avatars.com/api/?name=User&background=0066FF&color=fff")' }}
              />
            </div>
          </div>
        </header>

        {/* Breadcrumb (only if not on dashboard) */}
        <Breadcrumb />

        {/* Main Content Area */}
        <main className="max-w-[1200px] mx-auto px-10 py-8">
          <Routes>
            <Route path="/" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectPage />} />
            <Route path="/projects/:projectId/stories/:storyId" element={<StoryPage />} />
            <Route
              path="/projects/:projectId/stories/:storyId/testcases/:testCaseId"
              element={<TestCasePage />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </ToastProvider>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}