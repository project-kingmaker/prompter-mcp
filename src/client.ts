import { PrompterConfig } from "./config.js";
import {
  AddPromptsInput,
  AddPromptsResponse,
  DeckSnapshot,
  DeletePromptResponse,
  HealthResponse,
  PromptSnapshot,
  PromptsListResponse,
  ReorderPromptsInput,
  ReplacePromptsResponse,
  SelectPromptResponse,
  UpdatePromptResponse,
} from "./types.js";

export class PrompterApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = "PrompterApiError";
  }
}

export class PrompterClient {
  private readonly baseUrl: string;
  private readonly readOnly: boolean;
  private readonly timeoutMs: number;

  constructor(config: PrompterConfig) {
    this.baseUrl = config.apiBaseUrl;
    this.readOnly = config.readOnly;
    this.timeoutMs = config.timeoutMs;
  }

  private assertWritable(): void {
    if (this.readOnly) {
      throw new PrompterApiError("Server is running in read-only mode (PROMPTER_READ_ONLY=true).", 403);
    }
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    const init: RequestInit = {
      method,
      headers,
      signal: AbortSignal.timeout(this.timeoutMs),
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (err: any) {
      const msg = err?.message || String(err);
      throw new PrompterApiError(
        `Failed to connect to Prompter at ${this.baseUrl} (${msg}). Make sure the Prompter desktop app is running.`
      );
    }

    const text = await response.text();
    let parsed: any = null;
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { error: text };
      }
    }

    if (!response.ok) {
      const errorMsg = parsed?.error || `HTTP ${response.status} ${response.statusText}`;
      throw new PrompterApiError(errorMsg, response.status);
    }

    return parsed as T;
  }

  async health(): Promise<HealthResponse> {
    return this.request<HealthResponse>("GET", "/health");
  }

  async getDeck(): Promise<DeckSnapshot> {
    return this.request<DeckSnapshot>("GET", "/api/v1/deck");
  }

  async listPrompts(): Promise<PromptsListResponse> {
    return this.request<PromptsListResponse>("GET", "/api/v1/prompts");
  }

  async getPrompt(index: number): Promise<PromptSnapshot> {
    return this.request<PromptSnapshot>("GET", `/api/v1/prompts/${index}`);
  }

  async addPrompts(input: AddPromptsInput): Promise<AddPromptsResponse> {
    this.assertWritable();
    return this.request<AddPromptsResponse>("POST", "/api/v1/prompts", input);
  }

  async updatePrompt(index: number, text: string): Promise<UpdatePromptResponse> {
    this.assertWritable();
    return this.request<UpdatePromptResponse>("PATCH", `/api/v1/prompts/${index}`, { text });
  }

  async deletePrompt(index: number): Promise<DeletePromptResponse> {
    this.assertWritable();
    return this.request<DeletePromptResponse>("DELETE", `/api/v1/prompts/${index}`);
  }

  async replacePrompts(prompts: string[]): Promise<ReplacePromptsResponse> {
    this.assertWritable();
    return this.request<ReplacePromptsResponse>("PUT", "/api/v1/prompts", { prompts });
  }

  async reorderPrompts(input: ReorderPromptsInput): Promise<ReplacePromptsResponse> {
    this.assertWritable();
    return this.request<ReplacePromptsResponse>("POST", "/api/v1/prompts/reorder", input);
  }

  async selectPrompt(index: number | null): Promise<SelectPromptResponse> {
    this.assertWritable();
    return this.request<SelectPromptResponse>("POST", "/api/v1/deck/select", { index });
  }
}
