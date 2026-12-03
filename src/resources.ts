import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PrompterClient } from "./client.js";

export function registerResources(server: McpServer, client: PrompterClient): void {
  server.resource(
    "deck",
    "prompter://deck",
    {
      description: "Live JSON snapshot of the currently open Prompter deck.",
      mimeType: "application/json",
    },
    async (uri) => {
      const deck = await client.getDeck();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(deck, null, 2),
          },
        ],
      };
    }
  );

  server.resource(
    "prompt-by-index",
    new ResourceTemplate("prompter://prompts/{index}", { list: undefined }),
    {
      description: "Individual prompt card from the open Prompter deck by 0-based index.",
      mimeType: "application/json",
    },
    async (uri, { index }) => {
      const idxStr = Array.isArray(index) ? index[0] : index;
      const idx = Number.parseInt(idxStr, 10);
      if (Number.isNaN(idx) || idx < 0) {
        throw new Error(`Invalid prompt index: "${idxStr}"`);
      }
      const prompt = await client.getPrompt(idx);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(prompt, null, 2),
          },
        ],
      };
    }
  );
}
