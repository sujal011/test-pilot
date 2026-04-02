import { useState } from "react";
import type { TestCase } from "../../types";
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
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-text-muted font-bold uppercase tracking-wider">
            <button onClick={onBack} className="hover:text-primary transition-colors">Test Case</button>
          </div>
          <h1 className="text-text-main text-2xl font-bold tracking-tight">{tc.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHistoryPanel(true)}
            className="h-10 px-4 border border-border-color text-text-muted text-sm font-bold rounded hover:bg-white hover:text-text-main transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">history</span>
            History
          </button>
          <button 
            onClick={() => setShowRunPanel(true)}
            className="h-10 px-4 bg-primary text-white text-sm font-bold rounded hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">play_arrow</span>
            Execute
          </button>
        </div>
      </div>

      <div className="bg-surface border border-border-color rounded p-6">
        <div className="flex flex-col gap-3">
          <div className="text-xs text-text-muted font-bold uppercase tracking-wider">Context</div>
          <p className="text-text-main text-sm leading-relaxed">{tc.description || "No description provided."}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
         <div className="flex items-center justify-between border-b border-border-color pb-3">
            <h2 className="text-text-main text-lg font-bold">Steps ({tc.steps.length})</h2>
            <button className="text-primary text-xs font-bold hover:underline">+ Add Step</button>
         </div>
         
         <div className="flex flex-col gap-3">
            {tc.steps.map((step, i) => (
              <div 
                key={step.id} 
                className="bg-surface border border-border-color rounded p-4 flex gap-4 group hover:border-gray-300 transition-colors"
                onDoubleClick={() => setEditingStepId(step.id)}
              >
                <div className="w-6 h-6 rounded-full bg-background-light flex items-center justify-center text-[10px] font-bold text-text-muted shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1">
                  {editingStepId === step.id ? (
                    <StepEditor
                      step={step}
                      onSave={(text) => saveStep(step.id, text)}
                      onCancel={() => setEditingStepId(null)}
                    />
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-text-main leading-relaxed">{step.natural_language_step}</span>
                      <button 
                        onClick={() => setEditingStepId(step.id)}
                        className="opacity-0 group-hover:opacity-100 material-symbols-outlined text-gray-400 hover:text-primary transition-all text-lg"
                      >
                        edit
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
         </div>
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
    </div>
  );
}

