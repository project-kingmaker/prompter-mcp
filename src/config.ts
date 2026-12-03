export const DEFAULT_PROMPTER_API_URL = "http://127.0.0.1:4777";
export const DEFAULT_TIMEOUT_MS = 10000;

export interface PrompterConfig {
  apiBaseUrl: string;
  readOnly: boolean;
  timeoutMs: number;
}

export function parseConfig(env: NodeJS.ProcessEnv = process.env): PrompterConfig {
  const rawUrl = env.PROMPTER_API_URL?.trim() || DEFAULT_PROMPTER_API_URL;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL format in PROMPTER_API_URL: "${rawUrl}"`);
  }

  const path = parsed.pathname.replace(/\/+$/, "");
  const apiBaseUrl = `${parsed.origin}${path === "/" ? "" : path}`;

  const readOnly = env.PROMPTER_READ_ONLY === "true" || env.PROMPTER_READ_ONLY === "1";
  const parsedTimeout = env.PROMPTER_TIMEOUT_MS ? parseInt(env.PROMPTER_TIMEOUT_MS, 10) : DEFAULT_TIMEOUT_MS;
  const timeoutMs = Number.isNaN(parsedTimeout) || parsedTimeout <= 0 ? DEFAULT_TIMEOUT_MS : parsedTimeout;

  return {
    apiBaseUrl,
    readOnly,
    timeoutMs,
  };
}
