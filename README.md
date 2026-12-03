# prompter-mcp

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MCP SDK](https://img.shields.io/badge/MCP%20SDK-1.6-000000)](https://modelcontextprotocol.io/)
[![Zod](https://img.shields.io/badge/Zod-3.24-3E67B1)](https://zod.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-3.0-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A **Model Context Protocol (MCP)** server that bridges AI coding assistants with the [Prompter](https://github.com/project-kingmaker/prompter) desktop application—enabling programmatic inspection, authoring, and reorganization of prompt decks with human-in-the-loop safety.

---

## Architecture

`prompter-mcp` runs as a local `stdio` MCP server and communicates over `localhost` HTTP with the embedded API server inside the running Prompter GUI (`127.0.0.1:4777` by default).

```mermaid
flowchart LR
    A["AI Client<br/>(Claude, Cursor, Antigravity)"] <-->|"stdio (JSON-RPC / MCP)"| B["prompter-mcp<br/>(Node.js + Zod)"]
    B <-->|"HTTP (127.0.0.1:4777)"| C["Prompter Desktop GUI<br/>(In-Memory Deck)"]
```

### Engineering & Safety Highlights

- **Human-in-the-Loop Mutations**: All write operations update the in-memory deck and mark it **dirty** in the Prompter GUI—nothing is auto-saved to disk or executed without your manual review.
- **Strict Runtime Validation**: Tool inputs and API payloads are validated with **Zod** schemas, ensuring predictable contracts between the LLM client and the desktop app.
- **Read-Only Guardrail**: Set `PROMPTER_READ_ONLY=true` to disable all mutating tools when you only want an AI assistant to inspect or analyze your deck.
- **Resilient Local Transport**: Configurable HTTP timeouts (`PROMPTER_TIMEOUT_MS`) prevent hung tool calls if the desktop app is closed or busy.

---

## Prerequisites

1. **Prompter Desktop App** running locally (automatically starts its embedded HTTP API on `127.0.0.1:4777`, or a custom port via `--port` / `PROMPTER_PORT`).
2. **Node.js** `>= 18.0.0`.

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

Add `prompter` to your MCP client configuration (e.g., Claude Desktop, Cursor, or Antigravity):

```json
{
  "mcpServers": {
    "prompter": {
      "command": "node",
      "args": ["/path/to/prompter-mcp/dist/index.js"],
      "env": {
        "PROMPTER_API_URL": "http://127.0.0.1:4777"
      }
    }
  }
}
```

---

## Capabilities

### Tools

| Tool | Mode | Description |
| :--- | :--- | :--- |
| `get_deck` | Read | Get full open deck state (`file_path`, `dirty`, `selected_index`, `is_running`, `count`, `prompts`). |
| `list_prompts` | Read | List all prompts in the open deck. |
| `get_prompt` | Read | Get a single prompt by 0-based `index`. |
| `add_prompts` | Write | Add one (`text`) or more (`texts`) prompts at an optional `index`. |
| `update_prompt` | Write | Update the `text` of a prompt at `index`. |
| `delete_prompt` | Write | Delete a prompt at `index`. |
| `replace_prompts` | Write | Replace all prompts in the open deck. |
| `reorder_prompts` | Write | Move a prompt (`from_index` -> `to_index`) or apply a full `order` permutation. |
| `select_prompt` | Write | Select a prompt card in the GUI (`index` or `null`). |

### Resources

- `prompter://deck` — Live JSON snapshot of the open deck.
- `prompter://prompts/{index}` — Individual prompt JSON by 0-based index.

---

## Development

```bash
npm run typecheck   # TypeScript static type checking
npm test            # Run Vitest unit test suite
npm run build       # Bundle with tsup
```
