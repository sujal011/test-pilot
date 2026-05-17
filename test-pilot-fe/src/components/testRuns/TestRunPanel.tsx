import { useEffect, useState, useRef } from "react";
import { api, WS_BASE } from "../../lib/api";
import type { LogMessage, TestRun } from "../../types";
import { useToast } from "../ToastProvider";
import { ViewportPreview } from "../ViewportPreview";

interface TestRunPanelProps {
  testCaseId: string;
  testCaseTitle: string;
  onClose: () => void;
}

export function TestRunPanel({ testCaseId, testCaseTitle, onClose }: TestRunPanelProps) {
  const [run, setRun] = useState<TestRun | null>(null);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [starting, setStarting] = useState(false);
  const [showViewport, setShowViewport] = useState(true);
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

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "passed": return "check_circle";
      case "failed": return "cancel";
      case "running": return "autorenew";
      case "pending": return "schedule";
      default: return "circle";
    }
  };

  return (
    <div className="fixed inset-0 bg-background-dark/80 backdrop-blur-md flex items-center justify-center z-[300] p-4 lg:p-6">
      <div
        className="bg-terminal w-full rounded-lg border border-white/10 flex flex-col shadow-2xl overflow-hidden"
        style={{
          maxWidth: showViewport ? "96vw" : "56rem",
          height: "88vh",
          transition: "max-width 0.3s ease",
        }}
      >
        {/* ── Header ── */}
        <div className="px-5 h-13 border-b border-white/10 flex items-center justify-between bg-white/[0.02] shrink-0" style={{ minHeight: 52 }}>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-gray-500">terminal</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Execution Console</span>
              <span className="text-sm text-gray-300 font-bold truncate max-w-[300px]">{testCaseTitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {run && (
              <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 ${getStatusColor(run.status)}`}>
                <span className={`material-symbols-outlined text-[12px] ${run.status === "running" ? "animate-spin" : ""}`}>
                  {getStatusIcon(run.status)}
                </span>
                {run.status}
              </span>
            )}
            {/* Viewport toggle */}
            <button
              onClick={() => setShowViewport((v) => !v)}
              title={showViewport ? "Hide live viewport" : "Show live viewport"}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border transition-all ${
                showViewport
                  ? "border-blue-500/40 bg-blue-500/10 text-blue-400"
                  : "border-white/10 bg-white/5 text-gray-500 hover:text-gray-300"
              }`}
            >
              <span className="material-symbols-outlined text-[13px]">videocam</span>
              {showViewport ? "Hide Viewport" : "Show Viewport"}
            </button>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* ── Body (split layout) ── */}
        <div className="flex-1 overflow-hidden flex" style={{ minHeight: 0 }}>
          {/* Left: Console logs */}
          <div
            className="flex flex-col border-r border-white/5 overflow-hidden"
            style={{
              width: showViewport ? "42%" : "100%",
              transition: "width 0.3s ease",
              minWidth: 0,
            }}
          >
            {/* Controls bar */}
            <div className="px-5 py-2.5 bg-white/[0.01] border-b border-white/5 flex items-center justify-between text-xs font-mono text-gray-500 shrink-0">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">timer</span>
                  {run?.duration_seconds ? `${Math.round(run.duration_seconds)}s` : "0s"}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">fingerprint</span>
                  ID: {run ? run.id.split('-')[0] : "----"}
                </span>
                <span className="flex items-center gap-1 text-[10px]">
                  <span className="material-symbols-outlined text-xs">format_list_bulleted</span>
                  {logs.length} events
                </span>
              </div>
              {!run && (
                <div className="flex gap-2">
                  <button
                    onClick={() => startRun({ useAi: true })}
                    disabled={starting}
                    className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded flex items-center gap-1 hover:bg-primary/90 disabled:opacity-50 transition-opacity"
                  >
                    <span className="material-symbols-outlined text-[12px]">play_arrow</span>
                    RUN WITH AI
                  </button>
                  <button
                    onClick={() => startRun({ useAi: false })}
                    disabled={starting}
                    className="px-3 py-1 border border-white/10 text-gray-400 text-[10px] font-bold rounded hover:bg-white/5 disabled:opacity-50 transition-opacity"
                  >
                    REPLAY (NO AI)
                  </button>
                </div>
              )}
              {run && run.status !== "running" && run.status !== "pending" && (
                <button
                  onClick={() => { setRun(null); setLogs([]); }}
                  className="text-primary hover:underline font-bold text-[10px]"
                >
                  NEW SESSION
                </button>
              )}
            </div>

            {/* Logs */}
            <div className="flex-1 overflow-y-auto p-5 font-mono text-xs leading-relaxed terminal-scrollbar" style={{ minHeight: 0 }}>
              {!run ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-4">
                  <span className="material-symbols-outlined text-4xl">settings_remote</span>
                  <p className="text-gray-400">Waiting for execution command...</p>
                  <p className="text-gray-600 text-[10px]">Choose RUN WITH AI or REPLAY above</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {logs.map((log, i) => {
                    const logKey = `log-${i}`;
                    if (log.type === "log" && "level" in log && "message" in log) {
                      return (
                        <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                          <span className="text-gray-700 shrink-0 select-none">[{i + 1}]</span>
                          <span className={log.level === "error" ? "text-error" : log.level === "debug" ? "text-gray-500" : "text-gray-300"}>
                            <span className="opacity-50 mr-2 uppercase tracking-tight font-bold">{String(log.level)}:</span>
                            {String(log.message)}
                          </span>
                        </div>
                      );
                    }
                    if (log.type === "command" && "command" in log) {
                      return (
                        <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                          <span className="text-gray-700 shrink-0 select-none">[{i + 1}]</span>
                          <div className="flex flex-col gap-1 w-full">
                            <div className="flex items-center gap-2 text-primary font-bold">
                              <span className="material-symbols-outlined text-[14px]">arrow_right_alt</span>
                              {log.command as string}
                            </div>
                            {"output" in log && Boolean(log.output) && (
                              <div className="bg-white/5 border border-white/5 rounded p-3 text-gray-400 mt-1 whitespace-pre-wrap text-[11px]">
                                {String(log.output)}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                    if (log.type === "status" && "status" in log) {
                      return (
                        <div key={logKey} className="flex items-center gap-2 py-2 animate-in fade-in duration-300">
                          <div className="h-px flex-1 bg-white/10" />
                          <span className={`text-[10px] font-bold uppercase tracking-widest ${getStatusColor(log.status as string)} bg-transparent border-none`}>
                            Status: {log.status as string}
                          </span>
                          <div className="h-px flex-1 bg-white/10" />
                        </div>
                      );
                    }
                    if (log.type === "summary" && "summary" in log) {
                      return (
                        <div key={logKey} className="flex gap-3 animate-in fade-in duration-300 slide-in-from-left-2">
                          <span className="text-gray-700 shrink-0 select-none">[{i + 1}]</span>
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

          {/* Right: Live Viewport panel */}
          {showViewport && (
            <div
              className="flex flex-col overflow-hidden"
              style={{ flex: 1, minWidth: 0 }}
            >
              {/* Viewport header */}
              <div className="px-4 py-2 bg-white/[0.015] border-b border-white/5 shrink-0 flex items-center gap-2">
                <span className="material-symbols-outlined text-[14px] text-gray-500">screen_share</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Live Browser Viewport</span>
                {run && (
                  <span className="text-[9px] text-gray-600 font-mono ml-auto">run/{run.id.split('-')[0]}</span>
                )}
              </div>

              {/* Viewport preview — fills remaining space */}
              <div className="flex-1 p-3" style={{ minHeight: 0 }}>
                {run ? (
                  <ViewportPreview runId={run.id} />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center gap-4 opacity-25">
                    <span className="material-symbols-outlined text-5xl">videocam_off</span>
                    <p className="text-gray-400 text-xs font-mono">Start a test run to see the live viewport</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
