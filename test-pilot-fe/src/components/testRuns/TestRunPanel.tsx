import { useEffect, useState, useRef } from "react";
import { api, WS_BASE } from "../../lib/api";
import type { LogMessage, TestRun } from "../../types";
import { useToast } from "../ToastProvider";

interface TestRunPanelProps {
  testCaseId: string;
  testCaseTitle: string;
  onClose: () => void;
}

export function TestRunPanel({ testCaseId, testCaseTitle, onClose }: TestRunPanelProps) {
  const [run, setRun] = useState<TestRun | null>(null);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [starting, setStarting] = useState(false);
  const { showError } = useToast();
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const startRun = async ({ useAi }: { useAi: boolean }) => {
    try {
      setStarting(true);
      setLogs([]);

      const data = await api.post<TestRun>(`/testcases/${testCaseId}/run?use_ai=${useAi}`, {});
      setRun(data);

      const ws = new WebSocket(`${WS_BASE}/ws/testruns/${data.id}`);
      ws.onmessage = (e) => {
        try {
          const msg: LogMessage = JSON.parse(e.data);
          setLogs((prev) => [...prev, msg]);
          if (msg.type === "status") {
            setRun((prev) => (prev ? { ...prev, status: (msg as any).status } : prev));
          }
        } catch (err) {
          console.warn("Failed to parse WS message", err);
        }
      };
    } catch (err) {
      showError("Failed to initiate test execution.");
    } finally {
      setStarting(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "passed": return "text-success bg-success/10 border-success/20";
      case "failed": return "text-error bg-error/10 border-error/20";
      case "running": return "text-primary bg-primary/10 border-primary/20 animate-pulse";
      default: return "text-text-muted bg-gray-100 border-gray-200";
    }
  };

  return (
    <div className="fixed inset-0 bg-background-dark/80 backdrop-blur-md flex items-center justify-center z-[300] p-4 lg:p-10">
      <div className="bg-terminal w-full max-w-4xl h-[80vh] rounded-lg border border-white/10 flex flex-col shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Console Header */}
        <div className="px-6 h-14 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-gray-500">terminal</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Execution Console</span>
              <span className="text-sm text-gray-300 font-bold">{testCaseTitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {run && (
              <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(run.status)}`}>
                {run.status}
              </span>
            )}
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* Console Body */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Controls Bar */}
          <div className="px-6 py-3 bg-white/[0.01] border-b border-white/5 flex items-center justify-between text-xs font-mono text-gray-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">timer</span>
                {run?.duration_seconds ? `${Math.round(run.duration_seconds)}s` : "0s"}
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">fingerprint</span>
                ID: {run ? run.id.split('-')[0] : "----"}
              </span>
            </div>
            {!run && (
              <div className="flex gap-2">
                <button 
                  onClick={() => startRun({ useAi: true })}
                  disabled={starting}
                  className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded flex items-center gap-1 hover:bg-primary/90 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[12px]">play_arrow</span>
                  RUN WITH AI
                </button>
                <button 
                   onClick={() => startRun({ useAi: false })}
                   disabled={starting}
                   className="px-3 py-1 border border-white/10 text-gray-400 text-[10px] font-bold rounded hover:bg-white/5 disabled:opacity-50"
                >
                   REPLAY (NO AI)
                </button>
              </div>
            )}
            {run && run.status !== "running" && run.status !== "pending" && (
                <button 
                  onClick={() => { setRun(null); setLogs([]); }}
                  className="text-primary hover:underline font-bold"
                >
                  START NEW SESSION
                </button>
            )}
          </div>

          {/* Logs Area */}
          <div className="flex-1 overflow-y-auto p-6 font-mono text-xs leading-relaxed terminal-scrollbar">
            {!run ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                <span className="material-symbols-outlined text-4xl mb-4">settings_remote</span>
                <p>Waiting for execution command...</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {logs.map((log, i) => {
                  const logKey = `log-${i}`;
                  if (log.type === "log" && "level" in log && "message" in log) {
                    return (
                      <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                        <span className="text-gray-700 shrink-0 select-none">[{i+1}]</span>
                        <span className={log.level === "error" ? "text-error" : log.level === "debug" ? "text-gray-500" : "text-gray-300"}>
                          <span className="opacity-50 mr-2 uppercase tracking-tight font-bold">{log.level}:</span>
                          {log.message as string}
                        </span>
                      </div>
                    );
                  }
                  if (log.type === "command" && "command" in log) {
                    return (
                      <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                        <span className="text-gray-700 shrink-0 select-none">[{i+1}]</span>
                        <div className="flex flex-col gap-1 w-full">
                          <div className="flex items-center gap-2 text-primary font-bold">
                            <span className="material-symbols-outlined text-[14px]">arrow_right_alt</span>
                            {log.command as string}
                          </div>
                          {"output" in log && log.output && (
                            <div className="bg-white/5 border border-white/5 rounded p-3 text-gray-400 mt-1 whitespace-pre-wrap text-[11px]">
                              {log.output as string}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                  if (log.type === "status" && "status" in log) {
                    return (
                      <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2 items-center gap-2 py-2">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${getStatusColor(log.status as string)} bg-transparent border-none`}>
                          Execution Status Updated: {log.status as string}
                        </span>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                    );
                  }
                  if (log.type === "summary" && "summary" in log) {
                    return (
                      <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                        <span className="text-gray-700 shrink-0 select-none">[{i+1}]</span>
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 my-2 text-gray-300 italic border-l-4 border-l-primary flex-1">
                          {log.summary as string}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
                <div ref={logEndRef} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

