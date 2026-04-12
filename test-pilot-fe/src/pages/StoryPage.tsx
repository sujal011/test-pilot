import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Story, TestCase } from "../types";
import { useToast } from "../components/ToastProvider";

export function StoryPage() {
  const { projectId, storyId } = useParams();
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();

  const [story, setStory] = useState<Story | null>(null);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!projectId || !storyId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const [stories, tcs] = await Promise.all([
          api.get<Story[]>(`/projects/${projectId}/stories`),
          api.get<TestCase[]>(`/user-stories/${storyId}/test-cases`)
        ]);
        const s = stories.find((x) => x.id === storyId) ?? null;
        setStory(s);
        setTestCases(tcs);
      } catch (err) {
        console.error(err);
        showError("Failed to load user story data.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [projectId, storyId, showError]);

  const generate = async () => {
    if (!storyId) return;
    try {
      setGenerating(true);
      const data = await api.post<{ test_cases: TestCase[] }>(`/stories/${storyId}/generate-tests`, {});
      const newCases = data.test_cases ?? [];
      setTestCases((prev) => [...prev, ...newCases]);
      if (newCases.length > 0) {
        showSuccess(`Generated ${newCases.length} test scenarios.`);
      }
    } catch (err) {
      showError("AI generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse flex flex-col gap-6">
      <div className="h-8 bg-gray-200 w-48 rounded"></div>
      <div className="h-32 bg-gray-200 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-40 bg-gray-200 rounded"></div>
        <div className="h-40 bg-gray-200 rounded"></div>
      </div>
    </div>;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-text-muted font-bold uppercase tracking-wider">
            <button onClick={() => navigate(`/projects/${projectId}`)} className="hover:text-primary transition-colors">
              User Story
            </button>
          </div>
          <h1 className="text-text-main text-2xl font-bold tracking-tight break-words">{story?.title}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => navigate(`/projects/${projectId}`)}
            className="h-10 px-4 border border-border-color text-text-muted text-sm font-bold rounded hover:bg-surface hover:text-text-main transition-colors whitespace-nowrap"
          >
            Back
          </button>
          <button
            onClick={generate}
            disabled={generating}
            className="h-10 px-6 bg-primary text-white text-sm font-bold rounded flex items-center justify-center gap-2 hover:bg-primary/90 disabled:bg-primary/80 transition-colors whitespace-nowrap min-w-[210px] shadow-sm"
          >
            {generating ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                <span className="animate-pulse">Generating AI Tests...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                <span>Generate Test Cases</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Story Info Card */}
      <div className="bg-surface border border-border-color rounded p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 md:items-start">
          <div className="flex-1 flex flex-col gap-3">
            <div className="text-xs text-text-muted font-bold uppercase tracking-wider">Description</div>
            <p className="text-text-main text-sm leading-relaxed whitespace-pre-wrap">
              {story?.description || "No description provided for this user story."}
            </p>
          </div>
          <div className="w-full md:w-64 flex flex-col gap-3 p-4 bg-background-light rounded border border-border-color/50">
            <div className="text-xs text-text-muted font-bold uppercase tracking-wider">Target Application</div>
            <a
              href={story?.base_url || "#"}
              target="_blank"
              rel="noreferrer"
              className="text-primary font-bold text-sm truncate hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">link</span>
              {story?.base_url?.replace("https://", "").replace("http://", "") || "Not set"}
            </a>
          </div>
        </div>
      </div>

      {/* Test Cases Grid */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-border-color pb-4">
          <h2 className="text-text-main text-xl font-bold tracking-tight">
            Test Cases <span className="text-text-muted font-medium ml-2">{testCases.length}</span>
          </h2>
        </div>

        {testCases.length === 0 && !generating ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-3xl text-gray-400">biotech</span>
            </div>
            <h3 className="text-text-main font-bold mb-1">No test cases generated</h3>
            <p className="text-text-muted text-sm max-w-xs mx-auto">
              Use our AI-powered logic to automatically generate test scenarios based on your user story.
            </p>
            <button
              onClick={generate}
              disabled={generating}
              className="mt-6 px-6 py-2 bg-primary text-white rounded font-bold text-sm hover:bg-primary/90 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              Generate Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
            {testCases.map((tc) => (
              <div
                key={tc.id}
                onClick={() => navigate(`/projects/${projectId}/stories/${storyId}/testcases/${tc.id}`)}
                className="bg-surface border border-border-color rounded-lg p-5 flex flex-col gap-4 cursor-pointer hover:border-gray-400 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <h4 className="text-text-main font-bold leading-snug group-hover:text-primary transition-colors">
                    {tc.title}
                  </h4>
                  <span className="text-xs text-text-muted font-medium whitespace-nowrap ml-4 bg-background-light px-2 py-0.5 rounded">
                    {tc.steps?.length || 0} Steps
                  </span>
                </div>
                <p className="text-text-muted text-xs line-clamp-2 leading-relaxed">
                  {tc.description || "No scenario description available."}
                </p>
                <div className="mt-auto pt-4 border-t border-border-color flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-text-muted uppercase tracking-wider">
                    <span className="material-symbols-outlined text-xs">history</span>
                    Ready for run
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">chevron_right</span>
                </div>
              </div>
            ))}
            {generating && (
              <>
                {[1, 2].map((i) => (
                  <div key={`skeleton-${i}`} className="bg-surface border border-primary/30 rounded-lg p-5 flex flex-col gap-4 relative overflow-hidden shadow-[0_0_15px_rgba(37,99,235,0.05)]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-pulse"></div>
                    <div className="absolute inset-0 bg-primary/5 animate-pulse"></div>
                    <div className="flex items-start justify-between relative z-10">
                      <div className="h-5 w-3/4 bg-gray-200/80 rounded animate-pulse"></div>
                      <div className="h-5 w-16 bg-gray-100 rounded animate-pulse"></div>
                    </div>
                    <div className="space-y-2 mt-2 relative z-10">
                      <div className="h-3 w-full bg-gray-100 rounded animate-pulse delay-75"></div>
                      <div className="h-3 w-5/6 bg-gray-100 rounded animate-pulse delay-100"></div>
                      <div className="h-3 w-4/6 bg-gray-100 rounded animate-pulse delay-150"></div>
                    </div>
                    <div className="mt-auto pt-4 border-t border-border-color flex items-center justify-between relative z-10">
                      <div className="h-4 w-24 bg-gray-100 rounded animate-pulse"></div>
                      <div className="h-4 w-4 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                    <div className="absolute inset-0 -translate-x-full border-t-2 border-primary/20 blur-[2px] animate-[pulse_2s_ease-in-out_infinite]" />
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

