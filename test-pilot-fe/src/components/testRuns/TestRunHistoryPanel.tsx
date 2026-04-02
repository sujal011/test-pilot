import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { TestRun } from "../../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useToast } from "../ToastProvider";

interface TestRunHistoryPanelProps {
  testCaseId: string;
  testCaseTitle: string;
  onClose: () => void;
}

export function TestRunHistoryPanel({
  testCaseId,
  testCaseTitle,
  onClose,
}: TestRunHistoryPanelProps) {
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { showError } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.get<TestRun[]>(`/testcases/${testCaseId}/testruns`);
        setRuns(data);
      } catch (err) {
        showError("Failed to load execution history.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [testCaseId, showError]);

  const selected = selectedId ? runs.find((r) => r.id === selectedId) ?? null : null;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "passed": return "text-success bg-success/10 border-success/20";
      case "failed": return "text-error bg-error/10 border-error/20";
      case "running": return "text-primary bg-primary/10 border-primary/20 animate-pulse";
      default: return "text-text-muted bg-gray-100 border-gray-200";
    }
  };

  return (
    <div className="fixed inset-0 bg-background-dark/60 backdrop-blur-sm flex items-center justify-center z-[400] p-4">
      <div className="bg-surface w-full max-w-3xl h-[85vh] rounded-xl border border-border-color shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 h-16 border-b border-border-color flex items-center justify-between bg-white">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Execution History</span>
            <span className="text-sm text-text-main font-bold truncate max-w-md">{testCaseTitle}</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-background-light flex items-center justify-center text-text-muted transition-colors">
            <span className="material-symbols-outlined shrink-0 text-xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 custom-scrollbar">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 opacity-50">
              <span className="material-symbols-outlined animate-spin text-3xl">loading</span>
              <p className="text-sm font-medium">Fetching history...</p>
            </div>
          ) : runs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-20 grayscale opacity-60">
              <span className="material-symbols-outlined text-6xl">history</span>
              <p className="text-sm text-text-muted max-w-xs">No execution records found for this test case scenario.</p>
            </div>
          ) : (
            <>
              {/* Runs Table */}
              <div className="border border-border-color rounded-lg overflow-hidden shrink-0">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-background-light border-b border-border-color text-[10px] font-bold text-text-muted uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Trigger</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {runs.map((run) => (
                      <tr 
                        key={run.id} 
                        onClick={() => setSelectedId(run.id)}
                        className={`border-b border-border-color/50 last:border-0 cursor-pointer transition-colors ${selectedId === run.id ? 'bg-primary/5' : 'hover:bg-background-light'}`}
                      >
                        <td className="px-4 py-3 text-text-main">
                          {new Date(run.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="px-4 py-3">
                           <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(run.status)}`}>
                            {run.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-muted font-medium text-xs">
                          {run.trigger_type || "manual"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button className={`text-xs font-bold ${selectedId === run.id ? 'text-primary' : 'text-text-muted hover:text-text-main'}`}>
                            DETAILS
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Selected Run Details */}
              {selected ? (
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                   <div className="flex items-center justify-between border-b border-border-color pb-3">
                      <h3 className="text-text-main font-bold">Session Summary</h3>
                      <div className="flex items-center gap-4 text-xs text-text-muted">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">timer</span>
                          {selected.duration_seconds ? `${Math.round(selected.duration_seconds)}s` : "--"}
                        </span>
                        <span className="font-mono text-[10px] bg-background-light px-2 py-0.5 rounded">
                          {selected.id.split('-')[0]}
                        </span>
                      </div>
                   </div>
                   
                   <div className="prose prose-sm max-w-none prose-p:text-text-main prose-headings:text-text-main prose-strong:text-text-main prose-code:bg-background-light prose-code:rounded prose-code:px-1 prose-pre:bg-background-dark prose-pre:text-gray-300">
                      {selected.summary ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {selected.summary}
                        </ReactMarkdown>
                      ) : (
                        <p className="italic text-text-muted">No execution summary provided for this run.</p>
                      )}
                   </div>
                </div>
              ) : (
                <div className="py-12 border-2 border-dashed border-border-color rounded-lg flex items-center justify-center bg-background-light/30">
                  <p className="text-xs text-text-muted font-bold uppercase tracking-wider">Select a run to view detailed summary</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

