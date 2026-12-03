export type RunStatus = "idle" | "running" | "success" | "failed";

export interface CommandOutput {
  exit_code: number | null;
  stdout: string;
  stderr: string;
  duration_ms: number;
}

export interface PromptSnapshot {
  index: number;
  text: string;
  status: RunStatus;
  last_output: CommandOutput | null;
}

export interface DeckSnapshot {
  file_path: string | null;
  dirty: boolean;
  selected_index: number | null;
  is_running: boolean;
  count: number;
  prompts: PromptSnapshot[];
}

export interface PromptsListResponse {
  prompts: PromptSnapshot[];
  selected_index: number | null;
  dirty: boolean;
  count: number;
}

export interface AddPromptsInput {
  text?: string;
  texts?: string[];
  index?: number;
  select?: boolean;
}

export interface AddPromptsResponse {
  added_indices: number[];
  deck: DeckSnapshot;
}

export interface UpdatePromptResponse {
  prompt: PromptSnapshot;
  dirty: boolean;
}

export interface DeletePromptResponse {
  deleted_index: number;
  deck: DeckSnapshot;
}

export interface ReplacePromptsResponse {
  deck: DeckSnapshot;
}

export type ReorderPromptsInput =
  | { from_index: number; to_index: number }
  | { order: number[] };

export interface SelectPromptResponse {
  selected_index: number | null;
  deck: DeckSnapshot;
}

export interface HealthResponse {
  status: string;
  version: string;
}
