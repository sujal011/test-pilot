import { C } from "./theme";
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
    <div style={{ background: C.white, borderBottom: `1px solid ${C.border}` }}>
      <div
        style={{
          maxWidth: 860,
          margin: "0 auto",
          padding: "8px 24px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12,
            color: C.textMuted,
          }}
        >
          <Link
            to="/"
            style={{
              color: C.blue,
              fontSize: 12,
              padding: 0,
              fontFamily: "inherit",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Projects
          </Link>
          <span>/</span>
          <span style={{ color: C.text, fontWeight: 500 }}>{projectId}</span>
        </div>
      </div>
    </div>
  );
}

function AppShell() {

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: ${C.slate}; font-family: 'DM Sans', sans-serif; color: ${C.text}; }
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.3 } }
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 6px; }
      `}</style>

      <ToastProvider>
        {/* Header */}
        <header
          style={{
            background: C.navy,
            borderBottom: `1px solid rgba(255,255,255,0.07)`,
            position: "sticky",
            top: 0,
            zIndex: 100,
          }}
        >
          <div
            style={{
              maxWidth: 860,
              margin: "0 auto",
              padding: "0 24px",
              height: 52,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: C.blue,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                }}
              >
                ⬡
              </div>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 15,
                  color: C.white,
                  letterSpacing: "-0.02em",
                }}
              >
                Agent Test Platform
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <a
                href="http://localhost:8000/docs"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.45)",
                  textDecoration: "none",
                  fontWeight: 500,
                }}
              >
                API Docs ↗
              </a>
              <div
                title="Backend connected"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: C.success,
                  boxShadow: `0 0 6px ${C.success}`,
                }}
              />
            </div>
          </div>
        </header>

        {/* Breadcrumb */}
        <Breadcrumb />

        {/* Main */}
        <main
          style={{
            maxWidth: 860,
            margin: "0 auto",
            padding: "28px 24px 60px",
          }}
        >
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
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}