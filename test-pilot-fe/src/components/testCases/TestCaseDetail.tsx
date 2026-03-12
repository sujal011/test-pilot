import { useState } from "react";
import { C } from "../../theme";
import type { TestCase } from "../../types";
import { Btn, Card, SectionTitle } from "../ui/Primitives";
import { StepEditor } from "./StepEditor";
import { TestRunPanel } from "../testRuns/TestRunPanel";
import { TestRunHistoryPanel } from "../testRuns/TestRunHistoryPanel";

interface TestCaseDetailProps {
  tc: TestCase;
  onBack: () => void;
}

export function TestCaseDetail({ tc: initialTc, onBack }: TestCaseDetailProps) {
  const [tc, setTc] = useState<TestCase>(initialTc);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [showRunPanel, setShowRunPanel] = useState(false);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);

  const saveStep = (stepId: string, text: string) => {
    setTc((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.id === stepId ? { ...s, natural_language_step: text } : s,
      ),
    }));
    setEditingStepId(null);
  };

  return (
    <>
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            background: C.blueFaint,
            border: "none",
            cursor: "pointer",
            color: C.blue,
            borderRadius: 8,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          ← Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>Test Case</div>
          <h2
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 700,
              color: C.navy,
            }}
          >
            {tc.title}
          </h2>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn onClick={() => setShowHistoryPanel(true)} variant="ghost">
            ⏱ History
          </Btn>
          <Btn onClick={() => setShowRunPanel(true)}>▶ Run</Btn>
        </div>
      </div>

      {tc.description && (
        <Card style={{ marginBottom: 16, background: C.blueFaint }}>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: C.textMid,
              lineHeight: 1.6,
            }}
          >
            {tc.description}
          </p>
        </Card>
      )}

      <SectionTitle>{`Steps (${tc.steps.length})`}</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {tc.steps.map((step, i) => (
          <Card key={step.id} style={{ padding: "12px 16px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div
                style={{
                  minWidth: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: C.bluePale,
                  color: C.blue,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  marginTop: 1,
                }}
              >
                {i + 1}
              </div>
              {editingStepId === step.id ? (
                <StepEditor
                  step={step}
                  onSave={(text) => saveStep(step.id, text)}
                  onCancel={() => setEditingStepId(null)}
                />
              ) : (
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      color: C.text,
                      lineHeight: 1.5,
                    }}
                  >
                    {step.natural_language_step}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingStepId(step.id)}
                    title="Edit step"
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: C.textMuted,
                      fontSize: 13,
                      padding: "2px 6px",
                      borderRadius: 5,
                      flexShrink: 0,
                    }}
                  >
                    ✎
                  </button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {showRunPanel && (
        <TestRunPanel
          testCaseId={tc.id}
          testCaseTitle={tc.title}
          onClose={() => setShowRunPanel(false)}
        />
      )}

      {showHistoryPanel && (
        <TestRunHistoryPanel
          testCaseId={tc.id}
          testCaseTitle={tc.title}
          onClose={() => setShowHistoryPanel(false)}
        />
      )}
    </>
  );
}

