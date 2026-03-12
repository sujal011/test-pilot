import { useState } from "react";
import { api } from "../../lib/api";
import type { TestStep } from "../../types";
import { Btn } from "../ui/Primitives";
import { useToast } from "../ToastProvider";

interface StepEditorProps {
  step: TestStep;
  onSave: (text: string) => void;
  onCancel: () => void;
}

export function StepEditor({ step, onSave, onCancel }: StepEditorProps) {
  const [text, setText] = useState(step.natural_language_step);
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useToast();

  const save = async () => {
    try {
      setSaving(true);
      await api.put(`/test-steps/${step.id}`, {
        natural_language_step: text,
      });
      onSave(text);
      showSuccess("Step updated.");
    } catch (err) {
      showError("Failed to update step.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", width: "100%" }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{
          flex: 1,
          padding: "6px 10px",
          borderRadius: 7,
          border: "1.5px solid #2563eb",
          fontSize: 12.5,
          outline: "none",
          fontFamily: "inherit",
        }}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") onCancel();
        }}
      />
      <Btn small onClick={save} disabled={saving}>
        {saving ? "…" : "Save"}
      </Btn>
      <Btn small variant="ghost" onClick={onCancel}>
        Cancel
      </Btn>
    </div>
  );
}

