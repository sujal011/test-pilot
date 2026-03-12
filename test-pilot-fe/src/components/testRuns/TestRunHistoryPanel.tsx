import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { C } from "../../theme";
import type { TestRun } from "../../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Badge, Btn, Card, Empty, Modal, SectionTitle } from "../ui/Primitives";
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
        console.error(err);
        showError("Failed to load test runs.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [testCaseId, showError]);

  const formatDateTime = (value?: string) => {
    if (!value) return "";
    try {
      const d = new Date(value);
      return d.toLocaleString();
    } catch {
      return value;
    }
  };

  const selected = selectedId ? runs.find((r) => r.id === selectedId) ?? null : null;

  return (
    <Modal title="Test Runs" onClose={onClose}>
      <div style={{ marginBottom: 6, fontSize: 12, color: C.textMid }}>
        History for: <span style={{ fontWeight: 600, color: C.navy }}>{testCaseTitle}</span>
      </div>

      {loading ? (
        <div style={{ padding: "24px 0", textAlign: "center", fontSize: 13, color: C.textMuted }}>
          Loading test runs…
        </div>
      ) : runs.length === 0 ? (
        <Empty icon="📭" message="No test runs yet for this test case." />
      ) : (
        <>
          <SectionTitle
            action={
              <Btn
                small
                variant="ghost"
                onClick={() => {
                  setSelectedId(null);
                }}
                disabled={!selectedId}
              >
                Clear selection
              </Btn>
            }
          >
            Recent runs
          </SectionTitle>

          <div
            style={{
              border: `1.5px solid ${C.border}`,
              borderRadius: 12,
              overflow: "hidden",
              background: C.white,
              maxHeight: 300,
            }}
          >
            <div style={{ overflowY: "auto", maxHeight: 300 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{
                      position: "sticky",
                      top: 0,
                      background: C.blueFaint,
                      borderBottom: `1px solid ${C.border}`,
                      zIndex: 1,
                    }}
                  >
                    <th style={{ textAlign: "left", padding: "10px 12px", fontSize: 11, color: C.textMid }}>
                      Date
                    </th>
                    <th style={{ textAlign: "left", padding: "10px 12px", fontSize: 11, color: C.textMid }}>
                      Status
                    </th>
                    <th style={{ textAlign: "left", padding: "10px 12px", fontSize: 11, color: C.textMid }}>
                      Run ID
                    </th>
                    <th style={{ textAlign: "right", padding: "10px 12px", fontSize: 11, color: C.textMid }}>
                      Summary
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => {
                    const isSelected = run.id === selectedId;
                    return (
                      <tr
                        key={run.id}
                        onClick={() => setSelectedId(run.id)}
                        style={{
                          cursor: "pointer",
                          background: isSelected ? "#eef2ff" : C.white,
                          borderBottom: `1px solid ${C.border}`,
                        }}
                      >
                        <td style={{ padding: "10px 12px", fontSize: 12, color: C.text }}>
                          <span style={{ color: C.textMuted }}>{formatDateTime(run.created_at)}</span>
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <Badge status={run.status} />
                        </td>
                        <td style={{ padding: "10px 12px", fontSize: 12, color: C.textMid }}>
                          <span style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: 11.5 }}>
                            {run.id}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right" }}>
                          <Btn
                            small
                            variant="ghost"
                            onClick={() => setSelectedId(run.id)}
                          >
                            View
                          </Btn>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {selected && (
            <div style={{ marginTop: 14 }}>
              <Card style={{ padding: "14px 16px", background: C.blueFaint }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <Badge status={selected.status} />
                      <span style={{ fontSize: 12, color: C.textMuted }}>
                        {formatDateTime(selected.created_at)}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: C.textMuted, wordBreak: "break-all" }}>
                      {selected.id}
                    </div>
                  </div>
                  <Btn small variant="ghost" onClick={() => setSelectedId(null)}>
                    Close
                  </Btn>
                </div>

                <div style={{ marginTop: 12 }}>
                  {selected.summary ? (
                    <div
                      style={{
                        background: C.white,
                        border: `1px solid ${C.border}`,
                        borderRadius: 10,
                        padding: "12px 12px",
                        color: C.text,
                        fontSize: 13,
                        lineHeight: 1.55,
                      }}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => (
                            <h1 style={{ fontSize: 16, margin: "10px 0 6px", color: C.navy }}>{children}</h1>
                          ),
                          h2: ({ children }) => (
                            <h2 style={{ fontSize: 15, margin: "10px 0 6px", color: C.navy }}>{children}</h2>
                          ),
                          h3: ({ children }) => (
                            <h3 style={{ fontSize: 14, margin: "10px 0 6px", color: C.navy }}>{children}</h3>
                          ),
                          p: ({ children }) => <p style={{ margin: "6px 0" }}>{children}</p>,
                          li: ({ children }) => <li style={{ margin: "4px 0" }}>{children}</li>,
                          code: ({ children }) => (
                            <code
                              style={{
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                fontSize: 12,
                                background: "#f1f5f9",
                                border: `1px solid ${C.border}`,
                                padding: "1px 6px",
                                borderRadius: 6,
                              }}
                            >
                              {children}
                            </code>
                          ),
                          pre: ({ children }) => (
                            <pre
                              style={{
                                margin: "10px 0",
                                padding: "10px 12px",
                                background: C.navy,
                                color: "#e2e8f0",
                                borderRadius: 10,
                                overflowX: "auto",
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                fontSize: 12,
                                lineHeight: 1.6,
                              }}
                            >
                              {children}
                            </pre>
                          ),
                          a: ({ href, children }) => (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: C.blue, textDecoration: "none", fontWeight: 600 }}
                            >
                              {children}
                            </a>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote
                              style={{
                                margin: "10px 0",
                                padding: "6px 10px",
                                borderLeft: `3px solid ${C.blue}`,
                                background: C.blueFaint,
                                borderRadius: 8,
                                color: C.textMid,
                              }}
                            >
                              {children}
                            </blockquote>
                          ),
                        }}
                      >
                        {selected.summary}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, color: C.textMuted }}>No summary available for this run.</div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

