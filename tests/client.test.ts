import { afterEach, describe, expect, it, vi } from "vitest";
import { PrompterApiError, PrompterClient } from "../src/client.js";

describe("PrompterClient", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches deck snapshot", async () => {
    const mockDeck = {
      file_path: "/tmp/prompts.json",
      dirty: false,
      selected_index: 0,
      is_running: false,
      count: 1,
      prompts: [{ index: 0, text: "Hello", status: "idle", last_output: null }],
    };

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockDeck), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = new PrompterClient({
      apiBaseUrl: "http://127.0.0.1:4777",
      readOnly: false,
      timeoutMs: 5000,
    });

    const deck = await client.getDeck();
    expect(deck).toEqual(mockDeck);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:4777/api/v1/deck",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("blocks mutating calls when readOnly is true", async () => {
    const client = new PrompterClient({
      apiBaseUrl: "http://127.0.0.1:4777",
      readOnly: true,
      timeoutMs: 5000,
    });

    await expect(client.addPrompts({ text: "test" })).rejects.toThrow(PrompterApiError);
    await expect(client.updatePrompt(0, "x")).rejects.toThrow(/read-only/i);
    await expect(client.deletePrompt(0)).rejects.toThrow(/read-only/i);
    await expect(client.replacePrompts([])).rejects.toThrow(/read-only/i);
    await expect(client.reorderPrompts({ from_index: 0, to_index: 1 })).rejects.toThrow(/read-only/i);
    await expect(client.selectPrompt(0)).rejects.toThrow(/read-only/i);
  });

  it("surfaces API error messages with status codes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Prompt index 9 out of range" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    const client = new PrompterClient({
      apiBaseUrl: "http://127.0.0.1:4777",
      readOnly: false,
      timeoutMs: 5000,
    });

    await expect(client.getPrompt(9)).rejects.toMatchObject({
      message: "Prompt index 9 out of range",
      statusCode: 404,
    });
  });
});
