import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { TestCase } from "../types";
import { Empty } from "../components/ui/Primitives";
import { useToast } from "../components/ToastProvider";
import { TestCaseDetail } from "../components/testCases/TestCaseDetail";

export function TestCasePage() {
  const { projectId, storyId, testCaseId } = useParams();
  const navigate = useNavigate();
  const { showError } = useToast();

  const pid = useMemo(() => projectId ?? "", [projectId]);
  const sid = useMemo(() => storyId ?? "", [storyId]);
  const tcid = useMemo(() => testCaseId ?? "", [testCaseId]);

  const [tc, setTc] = useState<TestCase | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!sid || !tcid) return;

    const load = async () => {
      try {
        setLoading(true);
        const tcs = await api.get<TestCase[]>(`/user-stories/${sid}/test-cases`);
        const found = tcs.find((x) => x.id === tcid) ?? null;
        if (!cancelled) setTc(found);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setTc(null);
          showError("Failed to load test case.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [sid, tcid, showError]);

  if (loading) {
    return <Empty icon="⟳" message="Loading test case…" />;
  }

  if (!tc) {
    return <Empty icon="⚠" message="Test case not found." />;
  }

  return (
    <TestCaseDetail tc={tc} onBack={() => navigate(`/projects/${pid}/stories/${sid}`)} />
  );
}

