import { describe, expect, it } from "vitest";
import { DEFAULT_PROMPTER_API_URL, DEFAULT_TIMEOUT_MS, parseConfig } from "../src/config.js";

describe("parseConfig", () => {
  it("uses sensible defaults when env vars are omitted", () => {
    const cfg = parseConfig({});
    expect(cfg).toEqual({
      apiBaseUrl: DEFAULT_PROMPTER_API_URL,
      readOnly: false,
      timeoutMs: DEFAULT_TIMEOUT_MS,
    });
  });

  it("normalizes trailing slashes and parses readOnly and timeout", () => {
    const cfg = parseConfig({
      PROMPTER_API_URL: "http://127.0.0.1:4999/",
      PROMPTER_READ_ONLY: "true",
      PROMPTER_TIMEOUT_MS: "5000",
    });
    expect(cfg).toEqual({
      apiBaseUrl: "http://127.0.0.1:4999",
      readOnly: true,
      timeoutMs: 5000,
    });
  });

  it("throws on invalid PROMPTER_API_URL", () => {
    expect(() => parseConfig({ PROMPTER_API_URL: "not-a-url" })).toThrow(
      /Invalid URL format in PROMPTER_API_URL/
    );
  });
});
