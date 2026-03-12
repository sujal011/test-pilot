import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { C } from "../../theme";
import type { Story, TestCase } from "../../types";
import { Btn, Card, Empty, SectionTitle } from "../ui/Primitives";
import { TestCaseDetail } from "../testCases/TestCaseDetail";
import { useToast } from "../ToastProvider";

interface StoryPanelProps {
  story: Story;
  onBack: () => void;
}

export function StoryPanel({ story, onBack }: StoryPanelProps) {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedTc, setSelectedTc] = useState<TestCase | null>(null);
  const { showError, showSuccess } = useToast();

  // Fetch existing test cases from the server when the story is opened
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get<TestCase[]>(`/user-stories/${story.id}/test-cases`)
      .then((data) => {
        if (!cancelled) {
          setTestCases(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setTestCases([]);
          showError("Failed to load test cases for this story.");
          console.error(err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [story.id, showError]);

  const generate = async () => {
    try {
      setGenerating(true);
      const data = await api.post<{ test_cases: TestCase[] }>(
        `/stories/${story.id}/generate-tests`,
        {},
      );
      const newCases = data.test_cases ?? [];
      setTestCases((prev) => [...prev, ...newCases]);
      if (newCases.length > 0) {
        showSuccess(`Generated ${newCases.length} test case(s).`);
      }
    } catch (err) {
      showError("Failed to generate test cases.");
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  if (selectedTc) {
    return <TestCaseDetail tc={selectedTc} onBack={() => setSelectedTc(null)} />;
  }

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
          <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 2 }}>User Story</div>
          <h2
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 700,
              color: C.navy,
            }}
          >
            {story.title}
          </h2>
          {story.base_url && (
            <a
              href={story.base_url}
              target="_blank"
              rel="noreferrer"
              style={{
                fontSize: 12,
                color: C.blue,
                textDecoration: "none",
              }}
            >
              ↗ {story.base_url}
            </a>
          )}
        </div>
        <Btn onClick={generate} disabled={generating}>
          {generating ? (
            <>
              <span
                style={{
                  animation: "spin 1s linear infinite",
                  display: "inline-block",
                }}
              >
                ⟳
              </span>{" "}
              Generating…
            </>
          ) : (
            "✦ Generate Tests"
          )}
        </Btn>
      </div>

      {story.description && (
        <Card style={{ marginBottom: 16, background: C.blueFaint }}>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: C.textMid,
              lineHeight: 1.6,
            }}
          >
            {story.description}
          </p>
        </Card>
      )}

      <SectionTitle>{`Test Cases (${testCases.length})`}</SectionTitle>

      {loading ? (
        <Empty icon="⟳" message="Loading test cases…" />
      ) : testCases.length === 0 ? (
        <Empty
          icon="🧪"
          message={
            generating
              ? "Generating test cases with AI…"
              : "No test cases yet. Click Generate Tests to create them."
          }
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {testCases.map((tc) => (
            <Card
              key={tc.id}
              style={{ cursor: "pointer" }}
              onClick={() => setSelectedTc(tc)}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 13.5,
                      color: C.navy,
                      marginBottom: 4,
                    }}
                  >
                    {tc.title}
                  </div>
                  {tc.description && (
                    <div
                      style={{
                        fontSize: 12,
                        color: C.textMuted,
                        lineHeight: 1.5,
                      }}
                    >
                      {tc.description}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 6,
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: 11, color: C.textMuted }}>
                    {tc.steps.length} steps
                  </span>
                  <span style={{ color: C.blue, fontSize: 12 }}>→</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

