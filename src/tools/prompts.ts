import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { PrompterClient } from "../client.js";

function ok(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function fail(action: string, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [{ type: "text" as const, text: `Failed to ${action}: ${message}` }],
  };
}

export function registerPromptTools(
  server: McpServer,
  client: PrompterClient,
  readOnly: boolean
): void {
  // 1. get_deck
  server.tool(
    "get_deck",
    "Get the full state of the open Prompter deck, including file path, dirty flag, selected index, running state, and all prompts with their statuses and last outputs.",
    {},
    async () => {
      try {
        return ok(await client.getDeck());
      } catch (err) {
        return fail("get deck", err);
      }
    }
  );

  // 2. list_prompts
  server.tool(
    "list_prompts",
    "List all prompts currently in the open Prompter deck.",
    {},
    async () => {
      try {
        return ok(await client.listPrompts());
      } catch (err) {
        return fail("list prompts", err);
      }
    }
  );

  // 3. get_prompt
  server.tool(
    "get_prompt",
    "Get a single prompt card from the open Prompter deck by its 0-based index.",
    {
      index: z.number().int().nonnegative().describe("0-based index of the prompt in the open deck."),
    },
    async (args) => {
      try {
        return ok(await client.getPrompt(args.index));
      } catch (err) {
        return fail(`get prompt ${args.index}`, err);
      }
    }
  );

  if (readOnly) {
    return;
  }

  // 4. add_prompts
  server.tool(
    "add_prompts",
    "Add one or more prompt strings to the open Prompter deck (marks the deck dirty in the GUI without auto-saving).",
    {
      text: z.string().optional().describe("Single prompt text to add."),
      texts: z.array(z.string()).optional().describe("Multiple prompt texts to add in order."),
      index: z.number().int().nonnegative().optional().describe("Optional 0-based insertion index (defaults to appending at the end)."),
      select: z.boolean().optional().describe("Whether to select the last added prompt in the GUI (defaults to true)."),
    },
    async (args) => {
      try {
        if (args.text === undefined && (!args.texts || args.texts.length === 0)) {
          return fail("add prompts", new Error("Provide either 'text' or a non-empty 'texts' array."));
        }
        return ok(
          await client.addPrompts({
            text: args.text,
            texts: args.texts,
            index: args.index,
            select: args.select,
          })
        );
      } catch (err) {
        return fail("add prompts", err);
      }
    }
  );

  // 5. update_prompt
  server.tool(
    "update_prompt",
    "Update the text of an existing prompt card at the given 0-based index.",
    {
      index: z.number().int().nonnegative().describe("0-based index of the prompt to update."),
      text: z.string().describe("New prompt text."),
    },
    async (args) => {
      try {
        return ok(await client.updatePrompt(args.index, args.text));
      } catch (err) {
        return fail(`update prompt ${args.index}`, err);
      }
    }
  );

  // 6. delete_prompt
  server.tool(
    "delete_prompt",
    "Delete a prompt card from the open Prompter deck by its 0-based index.",
    {
      index: z.number().int().nonnegative().describe("0-based index of the prompt to delete."),
    },
    async (args) => {
      try {
        return ok(await client.deletePrompt(args.index));
      } catch (err) {
        return fail(`delete prompt ${args.index}`, err);
      }
    }
  );

  // 7. replace_prompts
  server.tool(
    "replace_prompts",
    "Replace the entire list of prompts in the open Prompter deck.",
    {
      prompts: z.array(z.string()).describe("Complete replacement list of prompt strings."),
    },
    async (args) => {
      try {
        return ok(await client.replacePrompts(args.prompts));
      } catch (err) {
        return fail("replace prompts", err);
      }
    }
  );

  // 8. reorder_prompts
  server.tool(
    "reorder_prompts",
    "Reorder prompts in the open Prompter deck either by moving one item (from_index -> to_index) or by providing a full index permutation (order).",
    {
      from_index: z.number().int().nonnegative().optional().describe("0-based index of the prompt to move (use with to_index)."),
      to_index: z.number().int().nonnegative().optional().describe("0-based destination index (use with from_index)."),
      order: z.array(z.number().int().nonnegative()).optional().describe("Full permutation of 0..N-1 indices."),
    },
    async (args) => {
      try {
        if (args.order !== undefined) {
          return ok(await client.reorderPrompts({ order: args.order }));
        }
        if (args.from_index !== undefined && args.to_index !== undefined) {
          return ok(await client.reorderPrompts({ from_index: args.from_index, to_index: args.to_index }));
        }
        return fail(
          "reorder prompts",
          new Error("Provide either 'order' or both 'from_index' and 'to_index'.")
        );
      } catch (err) {
        return fail("reorder prompts", err);
      }
    }
  );

  // 9. select_prompt
  server.tool(
    "select_prompt",
    "Select a prompt card in the Prompter GUI by its 0-based index (or null to clear selection).",
    {
      index: z.number().int().nonnegative().nullable().describe("0-based prompt index to select, or null to deselect."),
    },
    async (args) => {
      try {
        return ok(await client.selectPrompt(args.index));
      } catch (err) {
        return fail("select prompt", err);
      }
    }
  );
}
