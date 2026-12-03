import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PrompterClient } from "./client.js";
import { PrompterConfig } from "./config.js";
import { registerResources } from "./resources.js";
import { registerPromptTools } from "./tools/prompts.js";

export function createPrompterMcpServer(config: PrompterConfig): McpServer {
  const client = new PrompterClient(config);

  const server = new McpServer({
    name: "prompter-mcp",
    version: "1.0.0",
  });

  registerPromptTools(server, client, config.readOnly);
  registerResources(server, client);

  return server;
}
