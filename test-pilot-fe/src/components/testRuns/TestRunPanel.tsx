import { useEffect, useState } from "react";
import { api, WS_BASE } from "../../lib/api";
import { C } from "../../theme";
import type { LogMessage, TestRun } from "../../types";
import { Badge, Btn, LogConsole } from "../ui/Primitives";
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

  useEffect(() => {
    return () => {
      // nothing to clean up here: log websocket is created per run
    };
  }, []);

  const startRun = async ({ useAi }: { useAi: boolean }) => {
    try {
      setStarting(true);
      setLogs([]);

      console.log("[UI] Starting test run for testCaseId:", testCaseId, "useAi:", useAi);

      const data = await api.post<TestRun>(`/testcases/${testCaseId}/run?use_ai=${useAi}`, {});
      setRun(data);
      console.log("[UI] Run created:", data);

      const ws = new WebSocket(`${WS_BASE}/ws/testruns/${data.id}`);
      ws.onopen = () => {
        console.log("[UI] Log WebSocket opened for run:", data.id);
      };
      ws.onmessage = (e) => {
        try {
          const msg: LogMessage = JSON.parse(e.data);
          setLogs((prev) => [...prev, msg]);
          console.log("[UI] WS message:", msg);

          if (msg.type === "status") {
            setRun((prev) => (prev ? { ...prev, status: (msg as any).status } : prev));
          }
        } catch (err) {
          console.warn("[UI] Failed to parse WS message", err, e.data);
        }
      };
      ws.onclose = () => {
        console.log("[UI] Log WebSocket closed for run:", data.id);
      };
      ws.onerror = (err) => {
        console.error("[UI] Log WebSocket error:", err);
      };
    } catch (err) {
      showError("Failed to start test run.");
      console.error(err);
    } finally {
      setStarting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10,22,40,0.6)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 1000,
        backdropFilter: "blur(3px)",
      }}
    >
      <div
        style={{
          background: C.white,
          borderRadius: "16px 16px 0 0",
          width: "100%",
          maxWidth: 760,
          padding: 24,
          maxHeight: "85vh",
          overflowY: "auto",
          boxShadow: "0 -8px 40px rgba(10,22,40,0.2)",
          animation: "slideUp 0.25s ease",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.blue,
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                marginBottom: 3,
              }}
            >
              Test Execution
            </div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.navy }}>
              {testCaseTitle}
            </h3>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {run && <Badge status={run.status} />}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: C.textMuted,
                fontSize: 22,
              }}
            >
              ×
            </button>
          </div>
        </div>

        {!run && (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div style={{ fontSize: 13, color: C.textMuted, marginBottom: 16 }}>
              Run with AI, or replay the last successful command sequence (no AI).
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
              <Btn onClick={() => startRun({ useAi: true })} disabled={starting}>
                {starting ? "Starting…" : "▶ Run with AI"}
              </Btn>
              <Btn
                variant="ghost"
                onClick={() => startRun({ useAi: false })}
                disabled={starting}
              >
                {starting ? "Starting…" : "↻ Replay (no AI)"}
              </Btn>
            </div>
          </div>
        )}

        {run && (
          <>
            <LogConsole logs={logs} />
            {run.status !== "running" && run.status !== "pending" && (
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Btn small variant="ghost" onClick={() => startRun({ useAi: true })}>
                    ↻ Run Again (AI)
                  </Btn>
                  <Btn small variant="ghost" onClick={() => startRun({ useAi: false })}>
                    ↻ Replay Stored (no AI)
                  </Btn>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

