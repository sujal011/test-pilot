export type RunStatus = "pending" | "running" | "passed" | "failed" | "error" | string;

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  created_at: string;
  stories_count?: number;
  last_run_status?: string;
  success_rate?: number;
}

export interface Story {
  id: string;
  project_id: string;
  title: string;
  description?: string | null;
  base_url?: string | null;
  test_cases_count?: number;
  success_rate?: number;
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
  test_case?: TestCase; // Added for activity feed
  status: RunStatus;
  summary?: string | null;
  created_at: string;
  ended_at?: string;
  duration_seconds?: number;
  trigger_type?: string;
}

export type LogMessage =
  | { type: "log"; level: "info" | "debug" | "error"; message: string }
  | { type: "command"; command: string; output?: string; exit_code: number }
  | { type: "status"; status: RunStatus }
  | { type: "summary"; summary: string }
  // Fallback for unknown shapes so UI does not crash
  | Record<string, unknown>;

