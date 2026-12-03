# prompter-mcp

Model Context Protocol (MCP) server for reading and managing prompts in the currently open [Prompter](https://github.com/project-kingmaker/prompter) desktop deck.

`prompter-mcp` connects over `localhost` HTTP to the embedded API server running inside the Prompter GUI app (`127.0.0.1:4777` by default). Mutations update the in-memory deck and mark it dirty in the GUI so you can review and save changes manually, and trigger runs yourself.

## Prerequisites

1. Start the **Prompter** desktop app (which automatically starts its embedded HTTP API on `127.0.0.1:4777`, or a custom port via `--port` / `PROMPTER_PORT`).
2. Node.js `>= 18.0.0`.

## Installation & Build

```bash
npm install
npm run build
```

## Configuration

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PROMPTER_API_URL` | `http://127.0.0.1:4777` | Base URL of the running Prompter GUI HTTP API. |
| `PROMPTER_READ_ONLY` | `false` | Set to `true` or `1` to disable all mutating tools. |
| `PROMPTER_TIMEOUT_MS` | `10000` | HTTP request timeout in milliseconds. |

## MCP Client Configuration

```json
{
  "mcpServers": {
    "prompter": {
      "command": "node",
      "args": ["/Users/leonid/src/prompter-mcp/dist/index.js"],
      "env": {
        "PROMPTER_API_URL": "http://127.0.0.1:4777"
      }
    }
  }
}
```

## Tools

- `get_deck` — Get full open deck state (`file_path`, `dirty`, `selected_index`, `is_running`, `count`, `prompts`).
- `list_prompts` — List all prompts in the open deck.
- `get_prompt` — Get a single prompt by 0-based `index`.
- `add_prompts` — Add one (`text`) or more (`texts`) prompts at an optional `index`.
- `update_prompt` — Update the `text` of a prompt at `index`.
- `delete_prompt` — Delete a prompt at `index`.
- `replace_prompts` — Replace all prompts in the open deck.
- `reorder_prompts` — Move a prompt (`from_index` -> `to_index`) or apply a full `order` permutation.
- `select_prompt` — Select a prompt card in the GUI (`index` or `null`).

## Resources

- `prompter://deck` — Live JSON snapshot of the open deck.
- `prompter://prompts/{index}` — Individual prompt JSON by 0-based index.

## Development

```bash
npm run typecheck
npm test
npm run build
```
