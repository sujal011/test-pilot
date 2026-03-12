export type RunStatus = "pending" | "running" | "passed" | "failed" | "error" | string;

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  created_at: string;
}

export interface Story {
  id: string;
  title: string;
  description?: string | null;
  base_url?: string | null;
}

export interface TestStep {
  id: string;
  natural_language_step: string;
}

export interface TestCase {
  id: string;
  title: string;
  description?: string | null;
  steps: TestStep[];
}

export interface TestRun {
  id: string;
  test_case_id?: string;
  status: RunStatus;
  summary?: string | null;
  created_at?: string;
}

export type LogMessage =
  | { type: "log"; level: "info" | "debug" | "error"; message: string }
  | { type: "command"; command: string; output?: string; exit_code: number }
  | { type: "status"; status: RunStatus }
  | { type: "summary"; summary: string }
  // Fallback for unknown shapes so UI does not crash
  | Record<string, unknown>;

